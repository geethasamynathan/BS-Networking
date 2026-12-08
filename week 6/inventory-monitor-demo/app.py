import logging
import os
import time

from azure.monitor.opentelemetry import configure_azure_monitor
from opentelemetry import trace
from opentelemetry.trace import Status, StatusCode

connection_string = os.getenv("APPLICATIONINSIGHTS_CONNECTION_STRING")

if connection_string:
    configure_azure_monitor(
        connection_string=connection_string,
        logger_name="inventory_demo",
    )

from flask import Flask, jsonify, render_template

app = Flask(__name__)

logger = logging.getLogger("inventory_demo")
logger.setLevel(logging.INFO)
tracer = trace.get_tracer("inventory_demo")


@app.get("/")
def home():
    return render_template("index.html")


@app.get("/api/lookup/<mode>")
def lookup(mode):
    if mode not in ("normal", "slow", "fail"):
        return jsonify(message="Unknown lookup mode"), 404

    with tracer.start_as_current_span("inventory.lookup") as span:
        span.set_attribute("demo.mode", mode)

        if mode == "slow":
            time.sleep(1)

        if mode == "fail":
            span.set_status(Status(StatusCode.ERROR, "Inventory unavailable"))
            logger.error("Inventory demo: lookup temporarily unavailable")
            return jsonify(message="Inventory lookup temporarily unavailable"), 503

        logger.info("Inventory demo: lookup succeeded (%s)", mode)
        return jsonify(message="Laptop available", quantity=5), 200


if __name__ == "__main__":
    app.run(port=5000)