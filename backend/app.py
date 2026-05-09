from flask import Flask, jsonify, request
from flask_cors import CORS
from concurrent.futures import ThreadPoolExecutor

from kafka_service import get_acls, get_topics, create_topic, generate_alerts

app = Flask(__name__)
CORS(app)

executor = ThreadPoolExecutor(max_workers=4)


@app.route("/health")
def health():
    return jsonify({"status": "ok"}), 200


@app.route("/api/acls", methods=["GET"])
def acls():
    try:
        return jsonify(get_acls()), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/api/alerts", methods=["GET"])
def alerts():
    try:
        return jsonify(generate_alerts(get_acls())), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/api/topics", methods=["GET"])
def topics():
    try:
        return jsonify(get_topics()), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/api/topics", methods=["POST"])
def create_new_topic():
    body = request.get_json()
    if not body or "name" not in body:
        return jsonify({"error": "Missing 'name' in request body"}), 400
    try:
        return jsonify(create_topic(body["name"], body.get("partitions", 1), body.get("replication", 1))), 201
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/api/summary", methods=["GET"])
def summary():
    try:
        # Fetch acls and topics in parallel to halve response time
        fa = executor.submit(get_acls)
        ft = executor.submit(get_topics)
        acls_data   = fa.result(timeout=25)
        topics_data = ft.result(timeout=25)
        alerts_data = generate_alerts(acls_data)

        severity_counts = {"CRITICAL": 0, "HIGH": 0, "MEDIUM": 0, "LOW": 0}
        for a in alerts_data:
            severity_counts[a["severity"]] = severity_counts.get(a["severity"], 0) + 1

        return jsonify({
            "total_acls":        len(acls_data),
            "total_topics":      len(topics_data),
            "total_alerts":      len(alerts_data),
            "severity_counts":   severity_counts,
            "unique_principals": list({acl["principal"] for acl in acls_data}),
        }), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)