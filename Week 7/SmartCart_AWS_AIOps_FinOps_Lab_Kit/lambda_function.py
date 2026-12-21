import json
import random
import time

def handler(event, context):
    mode = event.get("mode", "normal")
    if mode not in ("normal", "payment", "database", "slow"):
        raise ValueError("Unsupported lab mode")
    if mode == "slow":
        time.sleep(2)
    count = 80 if mode == "normal" else 30
    for i in range(count):
        status, message = 200, "Order processed"
        latency = random.randint(30, 100)
        if mode == "payment" and i % 3 == 0:
            status, message = 504, "Payment gateway timeout"
        elif mode == "database" and i % 3 == 0:
            status, message = 503, "Database connection pool exhausted"
        elif mode == "slow":
            latency = random.randint(1500, 2500)
        print(json.dumps({"event":"order", "mode":mode, "status":status,
                          "message":message, "latency_ms":latency}))
    if mode in ("payment", "database"):
        raise RuntimeError("Simulated checkout " + mode + " failure")
    return {"ok": True, "mode":mode, "synthetic_orders":count,
            "message":"Orders processed (synthetic data only)"}
