import http from "k6/http";
import { check, sleep } from "k6";

export let options = {
    // Stages simulating a ramp-up load on a server experiencing CPU blocking
    stages: [
        { duration: "10s", target: 5 },  // Ramp-up to 5 users over 10 seconds
        { duration: "20s", target: 20 }, // Scale up to 20 users (server will degrade severely)
        { duration: "10s", target: 0 },  // Scale down to 0 users
    ],
};

export default function () {
    // Send a GET request to the root endpoint (which blocks the CPU on app-blocked.js)
    const res = http.get("http://localhost:3000/");

    // Assertions (Checks)
    // Response time checks will fail dramatically under concurrent load because 
    // the CPU-blocked loop forces synchronous serial execution (2 seconds per request).
    check(res, {
        "status is 200": (r) => r.status === 200,
        "transaction time is less than 500ms": (r) => r.timings.duration < 500,
    });

    sleep(1);
}
