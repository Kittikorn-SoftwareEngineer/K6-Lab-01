import http from "k6/http";
// check: used for making assertions (e.g. status code, response time)
// sleep: pauses execution between iterations to simulate real user behavior
import { check, sleep } from "k6";

export let options = {
    vus: 10,         // Simulates 10 concurrent Virtual Users
    duration: "10s", // Run the test for 10 seconds
};

export default function () {
    // Send a GET request to the root endpoint
    const res = http.get("http://localhost:3000/");

    // Assertions (Checks)
    check(res, {
        "status is 200": (r) => r.status === 200,
        "transaction time is less than 500ms": (r) => r.timings.duration < 500,
    });

    // Sleep for 1 second to control request rate (think time)
    sleep(1);
}
