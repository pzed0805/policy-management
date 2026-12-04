
import pidusage from "pidusage";

let highCpuCount = 0;

const monitorCPU = async () => {
    try {
        const stats = await pidusage(process.pid);

        console.log(`CPU Usage: ${stats.cpu.toFixed(2)}%`);

        if (stats.cpu >= 70) {
            highCpuCount++;
        } else {
            highCpuCount = 0;
        }

        if (highCpuCount >= 3) {
            console.log("CPU usage exceeded 70%. Restarting server...");
            process.exit(1);
        }
    } catch (error) {
        console.error("CPU monitoring error:", error.message);
    }
};

const startCPUMonitor = () => {
    setInterval(monitorCPU, 5000);
};

export default startCPUMonitor;
