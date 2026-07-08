async function run() {
  try {
    // 2. Send abandonment log with NULL applicantId
    console.log('Sending abandonment log...');
    let res = await fetch('http://localhost:5000/api/analytics/log', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        applicantId: null,
        logs: [
          { type: 'ABANDONMENT', stepName: 'Basic Profile', timeSpentSeconds: 10 }
        ],
        sessionMetrics: {
          totalTimeSpent: 12,
          errorCounts: { firstName: 1 },
          backtrackCount: 0,
          lastActiveField: 'firstName'
        }
      })
    });
    let data = await res.json();
    console.log('Log res:', data);

    // 3. Fetch analytics to verify
    console.log('Fetching analytics...');
    res = await fetch('http://localhost:5000/api/dashboard/analytics');
    data = await res.json();
    console.log('Dashboard Data:', JSON.stringify(data.abandonmentInsights, null, 2));

  } catch (err: any) {
    console.error('Error:', err.message);
  }
}
run();
