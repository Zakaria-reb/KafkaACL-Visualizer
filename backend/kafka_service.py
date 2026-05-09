import os
import time
import logging

from confluent_kafka.admin import (
    AdminClient,
    AclBindingFilter,
    ResourceType,
    ResourcePatternType,
    AclOperation,
    AclPermissionType,
    NewTopic,
)
from confluent_kafka import KafkaException

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

BOOTSTRAP_SERVERS = os.getenv("KAFKA_BOOTSTRAP_SERVERS", "localhost:29092")


# ─────────────────────────────────────────────
# AdminClient with retry
# ─────────────────────────────────────────────

def get_admin_client(retries: int = 8, delay: int = 5) -> AdminClient:
    """
    Try to connect to Kafka. Retry if not ready yet.
    Kafka takes 10-30s to start inside Docker.
    """
    for attempt in range(1, retries + 1):
        try:
            client = AdminClient({"bootstrap.servers": BOOTSTRAP_SERVERS})
            client.list_topics(timeout=5)
            logger.info(f"Connected to Kafka at {BOOTSTRAP_SERVERS}")
            return client
        except Exception as e:
            logger.warning(f"Attempt {attempt}/{retries} — Kafka not ready: {e}")
            if attempt < retries:
                time.sleep(delay)

    raise RuntimeError(f"Cannot connect to Kafka after {retries} attempts.")


# Lazy singleton
_admin_client = None

def admin_client() -> AdminClient:
    global _admin_client
    if _admin_client is None:
        _admin_client = get_admin_client()
    return _admin_client


# ─────────────────────────────────────────────
# ACL
# ─────────────────────────────────────────────

def get_acls() -> list[dict]:
    """
    Fetch all ACL bindings from Kafka.
    Returns a list of dicts ready for JSON serialization.
    """
    acl_filter = AclBindingFilter(
        restype=ResourceType.ANY,
        name=None,
        resource_pattern_type=ResourcePatternType.ANY,
        principal=None,
        host=None,
        operation=AclOperation.ANY,
        permission_type=AclPermissionType.ANY,
    )

    future = admin_client().describe_acls(acl_filter)

    try:
        acl_bindings = future.result()
    except KafkaException as e:
        raise RuntimeError(f"Failed to fetch ACLs: {e}")

    results = []
    for acl in acl_bindings:
        results.append(
            {
                "principal":     acl.principal,
                "host":          acl.host,
                "operation":     str(acl.operation).replace("AclOperation.", ""),
                "permission":    str(acl.permission_type).replace("AclPermissionType.", ""),
                "resource_type": str(acl.restype).replace("ResourceType.", ""),
                "resource_name": acl.name,
                "pattern_type":  str(acl.resource_pattern_type).replace("ResourcePatternType.", ""),
            }
        )
    return results


# ─────────────────────────────────────────────
# Topics
# ─────────────────────────────────────────────

def get_topics() -> list[dict]:
    """
    List all topics with metadata.
    """
    metadata = admin_client().list_topics(timeout=10)
    topics = []
    for name, topic_meta in metadata.topics.items():
        if name.startswith("__"):   # skip internal topics
            continue
        topics.append(
            {
                "name":       name,
                "partitions": len(topic_meta.partitions),
                "error":      str(topic_meta.error) if topic_meta.error else None,
            }
        )
    return topics


def create_topic(name: str, partitions: int = 1, replication: int = 1) -> dict:
    """
    Create a new Kafka topic.
    """
    new_topic = NewTopic(name, num_partitions=partitions, replication_factor=replication)
    futures = admin_client().create_topics([new_topic])

    for topic, future in futures.items():
        try:
            future.result()
            return {"created": topic}
        except KafkaException as e:
            raise RuntimeError(f"Failed to create topic '{topic}': {e}")


# ─────────────────────────────────────────────
# Alerts
# ─────────────────────────────────────────────

def generate_alerts(acls: list[dict]) -> list[dict]:
    """
    Analyze ACL list and produce security alerts.
    """
    alerts = []

    for acl in acls:
        principal = acl.get("principal", "")
        operation = acl.get("operation", "")
        permission = acl.get("permission", "")
        resource_type = acl.get("resource_type", "")

        # Wildcard principal
        if principal == "User:*":
            alerts.append(
                {
                    "severity": "CRITICAL",
                    "rule":     "WILDCARD_PRINCIPAL",
                    "message":  f"Wildcard principal 'User:*' has {operation} on {resource_type} '{acl.get('resource_name')}'",
                    "acl":      acl,
                }
            )

        # ALL operations
        if operation == "ALL":
            alerts.append(
                {
                    "severity": "HIGH",
                    "rule":     "ALL_OPERATIONS",
                    "message":  f"Principal '{principal}' has ALL operations on {resource_type} '{acl.get('resource_name')}'",
                    "acl":      acl,
                }
            )

        # DENY rules (unusual — flag for review)
        if permission == "DENY":
            alerts.append(
                {
                    "severity": "MEDIUM",
                    "rule":     "EXPLICIT_DENY",
                    "message":  f"Explicit DENY rule found for '{principal}' on {resource_type} '{acl.get('resource_name')}'",
                    "acl":      acl,
                }
            )

        # Wildcard host
        if acl.get("host") not in ("*", None) and acl.get("host") != "*":
            alerts.append(
                {
                    "severity": "LOW",
                    "rule":     "HOST_RESTRICTED",
                    "message":  f"ACL restricted to host '{acl.get('host')}' — verify this is intentional",
                    "acl":      acl,
                }
            )

    return alerts
