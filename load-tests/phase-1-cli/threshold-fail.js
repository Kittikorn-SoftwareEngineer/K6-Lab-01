import http from "k6/http";
import { check, sleep } from "k6";

export let options = {
    vus: 10,       // Simulates 10 concurrent Virtual Users
    duration: "10s", // Run the test for 10 seconds
};

export default function () {
    // Send a GET request to the /slow endpoint (which takes 1000ms asynchronously)
    const res = http.get("http://localhost:3000/slow");
    
    // Assertions (Checks)
    // The check for < 500ms will intentionally fail because /slow has a 1-second delay.
    check(res, {
        "status is 200": (r) => r.status === 200,
        "transaction time is less than 500ms": (r) => r.timings.duration < 500,
    });

    sleep(1);
}
