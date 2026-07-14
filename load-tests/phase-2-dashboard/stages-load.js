import http from "k6/http";
import { check, sleep } from "k6";

export let options = {
    // Stages simulate realistic traffic patterns (Ramp-up, Plateau, Ramp-down)
    stages: [
        { duration: "10s", target: 5 },  // Ramp-up: from 1 to 5 VUs over 10 seconds
        { duration: "20s", target: 20 }, // Stress: ramp-up to 20 VUs and hold for 20 seconds
        { duration: "10s", target: 0 },  // Ramp-down: scale back down to 0 VUs over 10 seconds
    ],
};

export default function () {
    // Send a GET request to the root endpoint
    const res = http.get("http://localhost:3000/");

    // Assertions (Checks)
    check(res, {
        "status is 200": (r) => r.status === 200,
        "transaction time is less than 500ms": (r) => r.timings.duration < 500,
    });

    sleep(1);
}
