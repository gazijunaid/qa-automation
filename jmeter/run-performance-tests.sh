#!/usr/bin/env bash
# ─────────────────────────────────────────────────────────────────
# JMeter Performance Test Runner
# Author: Junaid Gazi | Softwallet Innovative Technologies
# ─────────────────────────────────────────────────────────────────
set -euo pipefail

JMETER_HOME="${JMETER_HOME:-/opt/apache-jmeter}"
TEST_PLAN="jmeter/orangehrm-performance-test.jmx"
RESULTS_DIR="reports/performance"
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")

mkdir -p "$RESULTS_DIR"

echo "=========================================="
echo " OrangeHRM Performance Tests"
echo " Author: Junaid Gazi"
echo " Timestamp: $TIMESTAMP"
echo "=========================================="

# ── Load Test ─────────────────────────────────────────────────────
echo ""
echo "[1/3] Running LOAD TEST (100 users)..."
"$JMETER_HOME/bin/jmeter" \
  -n \
  -t "$TEST_PLAN" \
  -l "$RESULTS_DIR/load-test-$TIMESTAMP.jtl" \
  -e \
  -o "$RESULTS_DIR/load-test-report-$TIMESTAMP" \
  -Jtest_type=load \
  -Jthreads=100 \
  -Jrampup=60 \
  -Jduration=600

echo "[1/3] ✅ Load test complete. Report: $RESULTS_DIR/load-test-report-$TIMESTAMP/index.html"

# ── Stress Test ───────────────────────────────────────────────────
echo ""
echo "[2/3] Running STRESS TEST (500 users)..."
"$JMETER_HOME/bin/jmeter" \
  -n \
  -t "$TEST_PLAN" \
  -l "$RESULTS_DIR/stress-test-$TIMESTAMP.jtl" \
  -e \
  -o "$RESULTS_DIR/stress-test-report-$TIMESTAMP" \
  -Jtest_type=stress \
  -Jthreads=500 \
  -Jrampup=120 \
  -Jduration=900

echo "[2/3] ✅ Stress test complete. Report: $RESULTS_DIR/stress-test-report-$TIMESTAMP/index.html"

# ── Spike Test ────────────────────────────────────────────────────
echo ""
echo "[3/3] Running SPIKE TEST (10→500 users)..."
"$JMETER_HOME/bin/jmeter" \
  -n \
  -t "$TEST_PLAN" \
  -l "$RESULTS_DIR/spike-test-$TIMESTAMP.jtl" \
  -e \
  -o "$RESULTS_DIR/spike-test-report-$TIMESTAMP" \
  -Jtest_type=spike

echo "[3/3] ✅ Spike test complete. Report: $RESULTS_DIR/spike-test-report-$TIMESTAMP/index.html"

echo ""
echo "=========================================="
echo " All Performance Tests Completed!"
echo " Reports saved to: $RESULTS_DIR/"
echo "=========================================="

# ── Docker alternative ────────────────────────────────────────────
# To run via Docker (no local JMeter install needed):
# docker run --rm \
#   -v $(pwd)/jmeter:/jmeter \
#   -v $(pwd)/reports/performance:/reports \
#   justb4/jmeter \
#   -n -t /jmeter/orangehrm-performance-test.jmx \
#   -l /reports/results.jtl \
#   -e -o /reports/html-report
