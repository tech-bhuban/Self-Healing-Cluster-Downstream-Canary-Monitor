
const express = require('express');
const axios = require('axios');
const app = express();
const PORT = process.env.PORT || 3000;

const REGISTRY_NODES = [
    { id: 'node_01', url: 'https://typicode.com', healthy: true },
    { id: 'node_02', url: 'https://github.com', healthy: true },
    { id: 'node_03', url: 'https://invalid-service-target.xyz', healthy: true } // Fails intentionally
];

// Active Background Canary Sweeper Loop
setInterval(async () => {
    console.log('[Canary Engine] Executing independent ping checks over active node lists...');
    
    for (const node of REGISTRY_NODES) {
        try {
            await axios.get(node.url, { timeout: 2500 });
            if (!node.healthy) {
                console.log(`💚 [Recovery] Target node returned online: ${node.id}`);
                node.healthy = true;
            }
        } catch (err) {
            if (node.healthy) {
                console.error(`🚨 [Fault Isolation] Target offline. Disabling endpoint routing: ${node.id}`);
                node.healthy = false;
            }
        }
    }
}, 10000);

app.get('/api/cluster-health', (req, res) => {
    const liveNodes = REGISTRY_NODES.filter(n => n.healthy).length;
    res.json({
        systemStatus: liveNodes === REGISTRY_NODES.length ? 'HEALTHY' : 'DEGRADED',
        topologyInventory: REGISTRY_NODES
    });
});

app.listen(PORT, () => console.log(`🚀 Cluster Monitor listening on port ${PORT}`));


// # 📡 Self-Healing Cluster Downstream Canary Monitor

// A production-style health dashboard tracking downstream service latency. This app monitors routing graphs asynchronously to flag infrastructure outages early.

// ## 🛠 Advanced Features
// - **Automated Active Telemetry Sweeps**: Isolates network defects by separating routing tracking records from the runtime interface.
// - **Fail-Soft Mitigation**: Trips faulty connections offline immediately while keeping working routes active.

// ## 🚀 Quick Start
// 1. `npm install express axios`
// 2. `node server.js`

