#!/bin/bash
# ─────────────────────────────────────────────────────────────
# seed_acls.sh — Create demo topics and ACL rules in Kafka
# Run AFTER Kafka is healthy:  bash seed_acls.sh
# ─────────────────────────────────────────────────────────────

set -e

KAFKA="docker exec -it kafka"
BS="--bootstrap-server localhost:9092"

echo "▶ Creating topics..."
$KAFKA kafka-topics $BS --create --topic orders    --partitions 3 --if-not-exists
$KAFKA kafka-topics $BS --create --topic payments  --partitions 2 --if-not-exists
$KAFKA kafka-topics $BS --create --topic users     --partitions 1 --if-not-exists
$KAFKA kafka-topics $BS --create --topic audit-log --partitions 1 --if-not-exists

echo "▶ Adding ACL rules..."

# alice — READ on orders
$KAFKA kafka-acls $BS --add \
  --allow-principal User:alice \
  --operation READ \
  --topic orders

# bob — WRITE on payments
$KAFKA kafka-acls $BS --add \
  --allow-principal User:bob \
  --operation WRITE \
  --topic payments

# service-account — READ+WRITE on users
$KAFKA kafka-acls $BS --add \
  --allow-principal User:service-account \
  --operation READ \
  --topic users

$KAFKA kafka-acls $BS --add \
  --allow-principal User:service-account \
  --operation WRITE \
  --topic users

# auditor — READ on audit-log
$KAFKA kafka-acls $BS --add \
  --allow-principal User:auditor \
  --operation READ \
  --topic audit-log

# DANGEROUS: wildcard — should trigger CRITICAL alert
$KAFKA kafka-acls $BS --add \
  --allow-principal User:* \
  --operation ALL \
  --topic orders

echo "✅ Demo ACLs created. Open http://localhost:3000 to see them."
