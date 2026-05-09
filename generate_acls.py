import random
import subprocess

users = [
    "alice", "bob", "charlie", "david", "eva",
    "service-account", "auditor", "admin", "guest"
]

topics = [
    "payments", "users", "audit-log", "orders",
    "inventory", "logs", "notifications"
]

operations = ["READ", "WRITE", "DELETE", "ALTER", "DESCRIBE", "ALL"]

for i in range(1000):

    user = random.choice(users)
    topic = random.choice(topics)
    operation = random.choice(operations)

    cmd = [
        "docker", "exec", "-it", "kafka",
        "kafka-acls",
        "--bootstrap-server", "localhost:9092",
        "--add",
        f"--allow-principal", f"User:{user}",
        "--operation", operation,
        "--topic", topic
    ]

    subprocess.run(cmd)

print("1000 ACL générées")