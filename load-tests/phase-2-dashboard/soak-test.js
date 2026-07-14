import http from "k6/http";
import { check, sleep } from "k6";

export let options = {
    vus: 10,      // Simulates 10 concurrent Virtual Users
    duration: "3m", // Run the test for 3 minutes to observe stability under load
};

export default function () {
    // Send a GET request to the /slow endpoint
    const res = http.get("http://localhost:3000/slow");

    // Assertions (Checks)
    check(res, {
        "status is 200": (r) => r.status === 200,
        "transaction time is less than 500ms": (r) => r.timings.duration < 500,
    });

    sleep(1);
}
