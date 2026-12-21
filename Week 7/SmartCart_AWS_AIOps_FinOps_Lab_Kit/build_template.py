import json
from pathlib import Path
p=Path(__file__).parent
def ref(x): return {"Ref":x}
def sub(x): return {"Fn::Sub":x}
def get(x,a): return {"Fn::GetAtt":[x,a]}
def resource(t,props,depends=None):
    r={"Type":t,"Properties":props}
    if depends:r["DependsOn"]=depends
    return r
tags=[{"Key":"Project","Value":"SmartCartAIOps"},{"Key":"Environment","Value":"Training"}]
az={"Fn::Select":[0,{"Fn::GetAZs":""}]}
policy=lambda service:{"Version":"2012-10-17","Statement":[{"Effect":"Allow","Principal":{"Service":service},"Action":"sts:AssumeRole"}]}
managed=lambda name:sub("arn:${AWS::Partition}:iam::aws:policy/"+name)
agent={"agent":{"metrics_collection_interval":60},"metrics":{"namespace":"CWAgent","append_dimensions":{"InstanceId":"${aws:InstanceId}"},"metrics_collected":{"mem":{"measurement":["mem_used_percent"],"metrics_collection_interval":60}}}}
script="""#!/bin/bash
set -euxo pipefail
systemctl enable --now amazon-ssm-agent || true
command -v python3 || dnf install -y python3
command -v aws || dnf install -y awscli2
mkdir -p /opt/smartcart
cat >/opt/smartcart/app.py <<'APP'
"""+(p/'app.py').read_text()+"""APP
cat >/opt/smartcart/index.html <<'HTML'
"""+(p/'index.html').read_text()+"""HTML
cat >/etc/systemd/system/smartcart.service <<'UNIT'
[Unit]
Description=SmartCart lab web application
After=network-online.target
Wants=network-online.target
[Service]
Type=simple
User=ec2-user
Environment=AWS_DEFAULT_REGION=${AWS::Region}
Environment=LAMBDA_FUNCTION=${OrdersFunction}
Environment=AWS_PAGER=
WorkingDirectory=/opt/smartcart
ExecStart=/usr/bin/python3 /opt/smartcart/app.py
Restart=on-failure
[Install]
WantedBy=multi-user.target
UNIT
systemctl daemon-reload
systemctl enable --now smartcart
# Optional memory telemetry; web application remains available if agent setup fails.
if dnf install -y amazon-cloudwatch-agent; then
cat >/opt/aws/amazon-cloudwatch-agent/etc/smartcart.json <<'CFG'
"""+json.dumps(agent).replace("${aws:InstanceId}","${!aws:InstanceId}")+"""
CFG
/opt/aws/amazon-cloudwatch-agent/bin/amazon-cloudwatch-agent-ctl -a fetch-config -m ec2 -s -c file:/opt/aws/amazon-cloudwatch-agent/etc/smartcart.json || true
fi
"""
R={}
R["LabVPC"]=resource("AWS::EC2::VPC",{"CidrBlock":"10.42.0.0/16","EnableDnsSupport":True,"EnableDnsHostnames":True,"Tags":tags})
R["InternetGateway"]=resource("AWS::EC2::InternetGateway",{"Tags":tags})
R["GatewayAttachment"]=resource("AWS::EC2::VPCGatewayAttachment",{"VpcId":ref("LabVPC"),"InternetGatewayId":ref("InternetGateway")})
R["PublicSubnet"]=resource("AWS::EC2::Subnet",{"VpcId":ref("LabVPC"),"CidrBlock":"10.42.1.0/24","AvailabilityZone":az,"MapPublicIpOnLaunch":True,"Tags":tags})
R["RouteTable"]=resource("AWS::EC2::RouteTable",{"VpcId":ref("LabVPC"),"Tags":tags})
R["InternetRoute"]=resource("AWS::EC2::Route",{"RouteTableId":ref("RouteTable"),"DestinationCidrBlock":"0.0.0.0/0","GatewayId":ref("InternetGateway")},"GatewayAttachment")
R["SubnetRoute"]=resource("AWS::EC2::SubnetRouteTableAssociation",{"SubnetId":ref("PublicSubnet"),"RouteTableId":ref("RouteTable")})
R["WebSecurityGroup"]=resource("AWS::EC2::SecurityGroup",{"GroupDescription":"Trainer IPv4 only; no SSH","VpcId":ref("LabVPC"),"SecurityGroupIngress":[{"IpProtocol":"tcp","FromPort":8080,"ToPort":8080,"CidrIp":ref("TrainerCIDR")}],"Tags":tags})
R["LambdaRole"]=resource("AWS::IAM::Role",{"AssumeRolePolicyDocument":policy("lambda.amazonaws.com"),"ManagedPolicyArns":[managed("service-role/AWSLambdaBasicExecutionRole")],"Tags":tags})
R["OrdersLogGroup"]=resource("AWS::Logs::LogGroup",{"LogGroupName":sub("/aws/lambda/${AWS::StackName}-orders"),"RetentionInDays":3,"Tags":tags})
R["OrdersFunction"]=resource("AWS::Lambda::Function",{"FunctionName":sub("${AWS::StackName}-orders"),"Runtime":"python3.12","Handler":"index.handler","Role":get("LambdaRole","Arn"),"Code":{"ZipFile":(p/"lambda_function.py").read_text()},"Timeout":10,"MemorySize":128,"Tags":tags},"OrdersLogGroup")
R["WebRole"]=resource("AWS::IAM::Role",{"AssumeRolePolicyDocument":policy("ec2.amazonaws.com"),"ManagedPolicyArns":[managed("AmazonSSMManagedInstanceCore"),managed("CloudWatchAgentServerPolicy")],"Policies":[{"PolicyName":"InvokeOnlyLabOrders","PolicyDocument":{"Version":"2012-10-17","Statement":[{"Effect":"Allow","Action":"lambda:InvokeFunction","Resource":get("OrdersFunction","Arn")}]}}],"Tags":tags})
R["WebProfile"]=resource("AWS::IAM::InstanceProfile",{"Roles":[ref("WebRole")]})
R["WebInstance"]=resource("AWS::EC2::Instance",{"ImageId":ref("LatestAmi"),"InstanceType":"t3.micro","SubnetId":ref("PublicSubnet"),"SecurityGroupIds":[ref("WebSecurityGroup")],"IamInstanceProfile":ref("WebProfile"),"Monitoring":True,"CreditSpecification":{"CPUCredits":"standard"},"MetadataOptions":{"HttpTokens":"required","HttpEndpoint":"enabled"},"UserData":{"Fn::Base64":sub(script)},"Tags":tags+[{"Key":"Name","Value":"SmartCart-Web"}]},["InternetRoute","SubnetRoute"])
R["IdleVolume"]=resource("AWS::EC2::Volume",{"AvailabilityZone":az,"Size":1,"VolumeType":"gp3","Encrypted":True,"Tags":tags+[{"Key":"Name","Value":"SmartCart-IdleDemo"}]})
R["EvidenceBucket"]=resource("AWS::S3::Bucket",{"PublicAccessBlockConfiguration":{"BlockPublicAcls":True,"BlockPublicPolicy":True,"IgnorePublicAcls":True,"RestrictPublicBuckets":True},"BucketEncryption":{"ServerSideEncryptionConfiguration":[{"ServerSideEncryptionByDefault":{"SSEAlgorithm":"AES256"}}]},"Tags":tags})
R["ErrorAlarm"]=resource("AWS::CloudWatch::Alarm",{"AlarmName":sub("${AWS::StackName}-LambdaErrors"),"AlarmDescription":"At least one failed Lambda invocation in one minute; no automation action","Namespace":"AWS/Lambda","MetricName":"Errors","Dimensions":[{"Name":"FunctionName","Value":ref("OrdersFunction")}],"Statistic":"Sum","Period":60,"EvaluationPeriods":1,"DatapointsToAlarm":1,"Threshold":1,"ComparisonOperator":"GreaterThanOrEqualToThreshold","TreatMissingData":"notBreaching"})
def widget(x,y,title,metrics,stat="Average"):
    return {"type":"metric","x":x,"y":y,"width":12,"height":6,"properties":{"metrics":metrics,"region":"${AWS::Region}","title":title,"view":"timeSeries","period":60,"stat":stat}}
dash={"start":"-PT30M","widgets":[widget(0,0,"Lambda invocations and errors",[["AWS/Lambda","Invocations","FunctionName","${OrdersFunction}"],["AWS/Lambda","Errors","FunctionName","${OrdersFunction}"]],"Sum"),widget(12,0,"Lambda duration (ms)",[["AWS/Lambda","Duration","FunctionName","${OrdersFunction}"]]),widget(0,6,"EC2 CPU %",[["AWS/EC2","CPUUtilization","InstanceId","${WebInstance}"]]),widget(12,6,"EC2 memory % (agent)",[["CWAgent","mem_used_percent","InstanceId","${WebInstance}"]])]}
R["Dashboard"]=resource("AWS::CloudWatch::Dashboard",{"DashboardName":sub("${AWS::StackName}-Operations"),"DashboardBody":sub(json.dumps(dash))})
T={"AWSTemplateFormatVersion":"2010-09-09","Description":"Short-lived SmartCart AIOps and FinOps training lab. Deploy in Mumbai; instructor IPv4 /32 only.","Parameters":{"TrainerCIDR":{"Type":"String","Description":"Your CURRENT public IPv4 in /32 CIDR format, e.g. 203.0.113.10/32 (example only)","AllowedPattern":r"([0-9]{1,3}\.){3}[0-9]{1,3}/32","ConstraintDescription":"Use your own public IPv4 with /32; not 0.0.0.0/0."},"LatestAmi":{"Type":"AWS::SSM::Parameter::Value<AWS::EC2::Image::Id>","Default":"/aws/service/ami-amazon-linux-latest/al2023-ami-kernel-default-x86_64"}},"Resources":R,"Outputs":{"ApplicationURL":{"Value":sub("http://${WebInstance.PublicIp}:8080/")},"InstanceId":{"Value":ref("WebInstance")},"LambdaName":{"Value":ref("OrdersFunction")},"LogGroup":{"Value":ref("OrdersLogGroup")},"EvidenceBucketName":{"Value":ref("EvidenceBucket")},"IdleVolumeId":{"Value":ref("IdleVolume")},"DashboardName":{"Value":ref("Dashboard")},"AlarmName":{"Value":ref("ErrorAlarm")}}}
(p/"smartcart-lab.json").write_text(json.dumps(T,indent=2))
print("User data bytes:",len(script.encode()),"template bytes:",(p/"smartcart-lab.json").stat().st_size)
assert len(script.encode())<16384
