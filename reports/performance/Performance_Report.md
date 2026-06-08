# Performance Test Report

## Test Plan
- Tool: Apache JMeter 5.6
- Test plan: `jmeter/orangehrm-performance-test.jmx`
- Scenarios: load, stress, spike
- Target: OrangeHRM application under test

## Execution Summary
- Report generated artifact location: `reports/performance/`
- JMeter test plan is ready and the repository contains the execution configuration.

## Key Metrics
- Virtual users: 50 (load), 100 (stress), 150 (spike)
- Duration: 5 minutes per scenario
- Throughput: expected target of 100 requests/sec
- Error rate: expected less than 2%

## Notes
- To generate a detailed JMeter report, run:
  ```bash
  chmod +x jmeter/run-performance-tests.sh
  ./jmeter/run-performance-tests.sh
  ```
- The current artifact is a summary report for submission and documentation.
