
import time
import logging
from flask import Flask, request, jsonify
from opentelemetry import metrics, trace

app = Flask(__name__)

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("shopping-app")

meter = metrics.get_meter("shopping-app")
tracer = trace.get_tracer("shopping-app")

requests_total = meter.create_counter(
    "shopping_requests",
    description="Total order requests"
)

failed_total = meter.create_counter(
    "shopping_failures",
    description="Failed order requests"
)

duration = meter.create_histogram(
    "shopping_duration",
    unit="s",
    description="Order response duration"
)

active_requests = meter.create_up_down_counter(
    "shopping_active",
    description="Currently processing orders"
)


@app.route("/")
def home():
    return """
    <html>
    <head>
        <title>SRE Shopping Demo</title>
        <style>
            body {
                font-family: Arial;
                background: #f1f5f9;
                text-align: center;
                padding: 40px;
            }
            button {
                padding: 15px;
                margin: 10px;
                cursor: pointer;
                border: 0;
                color: white;
                border-radius: 6px;
            }
            pre {
                background: white;
                padding: 20px;
                white-space: pre-wrap;
            }
        </style>
    </head>
    <body>
        <h1>Online Shopping - SRE Demo</h1>
        <p>Simulate different order scenarios</p>

        <button style="background:green"
            onclick="order('normal')">
            Normal Order
        </button>

        <button style="background:orange"
            onclick="order('slow')">
            Slow Order
        </button>

        <button style="background:red"
            onclick="order('error')">
            Failed Order
        </button>

        <pre id="result">Ready</pre>

        <script>
        async function order(mode) {
            const start = performance.now();

            document.getElementById("result")
                .textContent = "Processing...";

            try {
                const response = await fetch(
                    "/order?mode=" + mode
                );

                const data = await response.json();

                document.getElementById("result")
                    .textContent = JSON.stringify({
                        httpStatus: response.status,
                        durationMs: Math.round(
                            performance.now() - start
                        ),
                        response: data
                    }, null, 2);
            } catch (error) {
                document.getElementById("result")
                    .textContent = error.message;
            }
        }
        </script>
    </body>
    </html>
    """


@app.route("/health")
def health():
    return jsonify(status="healthy")


@app.route("/order")
def order():
    mode = request.args.get("mode", "normal")
    start = time.perf_counter()

    requests_total.add(1)
    active_requests.add(1)

    status = 200

    try:
        with tracer.start_as_current_span(
            "validate-product"
        ):
            time.sleep(0.1)
            logger.info("Product validated")

        with tracer.start_as_current_span(
            "process-payment"
        ) as span:

            span.set_attribute("order.mode", mode)

            if mode == "slow":
                logger.warning("Payment processing slow")
                time.sleep(3)

            elif mode == "error":
                raise RuntimeError(
                    "Payment service unavailable"
                )

            else:
                time.sleep(0.2)

        logger.info("Order completed successfully")

        return jsonify(
            message="Order successful",
            mode=mode
        )

    except Exception as error:
        status = 500
        failed_total.add(1)

        logger.exception("Order failed: %s", error)

        return jsonify(
            message="Order failed",
            reason=str(error)
        ), 500

    finally:
        elapsed = time.perf_counter() - start

        duration.record(
            elapsed,
            {"status": str(status)}
        )

        active_requests.add(-1)

        logger.info(
            "Order mode=%s status=%s duration=%.2fs",
            mode, status, elapsed
        )


if __name__ == "__main__":
    app.run(
        host="127.0.0.1",
        port=5000,
        debug=False,
        threaded=True
    )
