# K6 Performance & Load Testing Lab

Lab จำลองและทดสอบประสิทธิภาพของแอปพลิเคชัน API (Load Testing) โดยใช้ **Grafana K6** ร่วมกับเซิร์ฟเวอร์ **Express.js (Node.js)** เพื่อวิเคราะห์พฤติกรรมของระบบภายใต้สภาวะโหลดรูปแบบต่างๆ (Smoke Test, Soak Test, และ Stress Test) ตลอดจนการค้นหาคอขวด (Bottleneck) จากการเขียนโค้ดที่บล็อกการทำงานของระบบ (CPU Blocking)

---

## Tech Stack & Tools

*   **Target Server (System Under Test - SUT):**
    *   [Node.js](https://nodejs.org/) (Runtime)
    *   [Express.js](https://expressjs.com/) (Web Framework - Version 5.x)
*   **Load Testing Engine:**
    *   [Grafana K6](https://k6.io/) (เครื่องมือทดสอบประสิทธิภาพระดับองค์กร)
*   **Visualization:**
    *   K6 Web Dashboard (อินเทอร์เฟซวิเคราะห์ผลลัพธ์แบบกราฟเรียลไทม์)

---

## โครงสร้างของ Lab นี้ (Lab Structure)

โครงสร้างโฟลเดอร์ของ Lab นี้ แบ่งแยกสคริปต์การทำ Performance Testing ออกเป็นโฟลเดอร์ตามเฟสอย่างชัดเจน ดังนี้

```text
k6-performance-lab/
├── .gitignore                     # รายการไฟล์ที่ไม่นำขึ้น Git (เช่น node_modules, reports)
├── README.md                      # เอกสารคู่มือและการวิเคราะห์ผลการทดสอบ
├── package.json                   # การตั้งค่า dependencies ของ Node.js
├── app.js                         # เซิร์ฟเวอร์ปกติ (Asynchronous / Non-blocking) [สำหรับ Phase 1 & 2]
├── app-2.js                       # เซิร์ฟเวอร์ทดสอบพิเศษ (Synchronous / CPU Blocking) [สำหรับ Phase 3]
└── load-tests/                    # สคริปต์การทำ Performance Testing
    ├── phase-1-cli/               # เฟส 1: วิเคราะห์ผลลัพธ์ผ่าน CLI และการกำหนด Thresholds
    │   ├── smoke-test.js          # ทดสอบโหลดเบื้องต้น (Smoke Test)
    │   └── threshold-fail.js      # ทดสอบจำลองกรณีผลลัพธ์ล้มเหลวตามเกณฑ์ (Threshold Fail)
    ├── phase-2-dashboard/         # เฟส 2: การวิเคราะห์ผลผ่าน Dashboard
    │   ├── soak-test.js           # ทดสอบแช่โหลดระยะยาว (Soak Test)
    │   └── stages-load.js         # ทดสอบโหลดแบบไล่ระดับขั้นบันได (Stages Load Test)
    └── phase-3-stress/            # เฟส 3: การวิเคราะห์โหลดเมื่อระบบล้มเหลว (Stress Test)
        └── stages-load-cpu.js     # สคริปต์ทดสอบเพื่อสังเกตพฤติกรรม Event Loop Blocking
```

---

## วิธีการติดตั้งระบบ (Installation)

1.  ทำการติดตั้ง Dependencies ที่จำเป็นสำหรับตัวเซิร์ฟเวอร์เป้าหมาย:
    ```bash
    npm install
    ```
2.  ติดตั้ง **K6 CLI** บนเครื่องของคุณ (ดูวิธีการติดตั้งเพิ่มเติมได้ที่ [K6 Installation Guide](https://k6.io/docs/get-started/installation/))

---

## แผนการทดสอบและการทดลองตามเฟส (Phases Breakdown)

---

### Phase 1: CLI Metrics & Thresholds
เฟสนี้มุ่งเน้นการวิเคราะห์ประสิทธิภาพเบื้องต้นผ่าน K6 Metrics การทดสอบในระดับพื้นฐาน (Smoke Test) และการทำ Assertions โดยดูผลการทดสอบผ่าน Command Line Interface (CLI)

#### 1. การเตรียมความพร้อม
เปิดเซิร์ฟเวอร์ปกติ (Standard Server) ขึ้นมาทำหน้าที่รับคำขอ:
```bash
node app.js
```

#### 2. รันสคริปต์ทดสอบ
*   **Smoke Test (ทดสอบระบบเบื้องต้น):**
    ส่งโหลดผู้ใช้งานพร้อมกัน 10 VUs ระยะเวลา 10 วินาที เพื่อดูว่าระบบสามารถทำงานได้เสถียรหรือไม่
    ```bash
    k6 run load-tests/phase-1-cli/smoke-test.js
    ```
*   **Threshold Fail Test (ทดสอบเงื่อนไขประสิทธิภาพ):**
    สคริปต์นี้ตั้งเป้าหมายว่าการตอบสนองของเซิร์ฟเวอร์ (Transaction time) จะต้องเร็วกว่า **500ms** แต่เมื่อเรียกไปยัง URL `/slow` ซึ่งมีการหน่วงเวลาไว้ 1,000ms ส่งผลให้ K6 CLI แจ้งเตือนการทำลายข้อตกลงประสิทธิภาพ (Threshold Fails) เป็นสีแดงอย่างชัดเจน
    ```bash
    k6 run load-tests/phase-1-cli/threshold-fail.js
    ```

---

### Phase 2: Dashboard Visualization
เฟสนี้แสดงภาพรวมการวิเคราะห์ที่ง่ายขึ้นผ่านตัวสร้างกราฟเว็บแดชบอร์ดแบบเรียลไทม์ ทำให้วิเคราะห์แนวโน้มของ P95/P99 latency และ throughput ได้มีประสิทธิภาพสูงขึ้น

#### 1. การตั้งค่าสภาพแวดล้อม (Environment Variables)
ในการเปิดใช้เว็บแดชบอร์ด ให้เปิดใช้งานผ่าน Environment Variable ตัวแปร `K6_WEB_DASHBOARD=true` ก่อนสั่งรัน K6

*   **สำหรับ Windows PowerShell:**
    ```powershell
    $env:K6_WEB_DASHBOARD="true"
    ```
*   **สำหรับ Linux / macOS:**
    ```bash
    export K6_WEB_DASHBOARD=true
    ```

#### 2. รันสคริปต์ทดสอบ
*   **Stages Load Test (ทดสอบขยายขนาดโหลด):**
    จำลองการเพิ่มผู้ใช้เป็นขั้นบันได (0 -> 5 -> 20 -> 0 VUs) เพื่อวิเคราะห์ความสามารถในการปรับตัวของแอปพลิเคชัน
    ```powershell
    # ตั้งค่าและรันด้วย K6 บน Windows PowerShell
    $env:K6_WEB_DASHBOARD="true"; k6 run load-tests/phase-2-dashboard/stages-load.js
    ```
*   **Soak Test (ทดสอบความคงทน):**
    ยิงโหลดระดับ 10 VUs แช่ไว้เป็นเวลา 3 นาที เพื่อค้นหาปัญหาหน่วยความจำรั่วไหล (Memory Leak) หรือการทำงานที่ถดถอยสะสม
    ```powershell
    # ตั้งค่าและรันด้วย K6 บน Windows PowerShell
    $env:K6_WEB_DASHBOARD="true"; k6 run load-tests/phase-2-dashboard/soak-test.js
    ```
*   **การเข้าดูแดชบอร์ด:**
    ในขณะที่ K6 กำลังทำงาน ให้เปิดเว็บเบราว์เซอร์แล้วเข้าไปที่ URL [http://localhost:5665](http://localhost:5665) เพื่อวิเคราะห์กราฟการตอบสนองทันที

---

### Phase 3: Stress Testing (CPU Bottleneck / ทำให้พัง)
เฟสนี้คือการศึกษาพฤติกรรมและการพังทลายของแอปพลิเคชันที่เกิดจาก **CPU-Blocking** (การเขียนโค้ดแบบซิงโครนัสที่ประมวลผลนานเกินไป) ซึ่งเป็นคอขวดระดับคลาสสิกของ Node.js

#### 1. สถาปัตยกรรมและผลกระทบของ CPU Blocking
Node.js ทำงานแบบ **Single-threaded Event Loop** ซึ่งเหมาะกับการประมวลผลงานที่เป็น Asynchronous I/O เป็นอย่างมาก แต่หากมีการรันโค้ดที่เป็น Synchronous Blocking (เช่น ลูป `while` ที่ประมวลผลหน่วงเวลาไว้ 2 วินาทีในไฟล์ `app-2.js`) เธรดการทำงานหลักจะถูกยึดไว้ ส่งผลให้ไม่สามารถไปทำกระบวนการรับคำขออื่นๆ ได้เลย

#### 2. การเตรียมเซิร์ฟเวอร์
ปิดตัวเซิร์ฟเวอร์ตัวเก่าก่อน แล้วทำการรันเซิร์ฟเวอร์จำลองปัญหา (CPU-Blocked Server):
```bash
node app-2.js
```

#### 3. รันสคริปต์ทดสอบแรงดัน (Stress Test)
จำลองผู้ใช้งานเข้ามาพร้อมกันในรูปแบบขั้นบันได เพื่อรอดูการถล่มลงมาของระบบเซิร์ฟเวอร์:
```powershell
# ตั้งค่าและรันด้วย K6 บน Windows PowerShell
$env:K6_WEB_DASHBOARD="true"; k6 run load-tests/phase-3-stress/stages-load-cpu.js
```

#### 4. บทสรุปการพังทลายของระบบที่สังเกตได้จาก Dashboard:
*   **Response Time สูงขึ้นสะสมแบบทวีคูณ:** เนื่องจากผู้ใช้แต่ละคนแย่งกันจองสิทธิ์ประมวลผล เธรดหลักจะทำงานแบบอนุกรม (Queue) ทำให้คนหลังๆ ต้องรอเป็นเวลาสะสม เช่น 2 วินาที, 4 วินาที, 6 วินาที ไปเรื่อยๆ จนเกินขีดจำกัด
*   **เกิด HTTP Error / Connection Timeout:** เมื่อเวลาตอบกลับเฉลี่ยยาวนานเกินเกณฑ์การตรวจสอบหรือหมดเวลาของฝั่งไคลเอนต์ (Client Timings)
*   **แนวทางการแก้ไข:** ในการพัฒนาซอฟต์แวร์ระดับโปรดักชัน ต้องระวังการเขียนโค้ดลักษณะนี้ หรือเปลี่ยนไปทำงานคำนวณที่หนักหน่วงบน Background Worker Threads หรือ Microservices อื่นแทน เพื่อรักษาสภาพความตอบสนองที่ลื่นไหลของ API หลักไว้

---

## แนวคิดหลักจาก Lab นี้ (Performance Engineering Concepts)

1.  **Non-blocking Asynchronous vs. Synchronous Blocking:**
    *   ฟังก์ชัน `setTimeout` (ใน `/slow`) เป็นการทำงานแบบ Asynchronous ซึ่งระบบจะส่งงานไปรอในหน่วยความจำและปล่อยเธรดหลักว่างให้สามารถไปรับคำขอคนอื่นต่อได้ทันที
    *   ลูป `while` (ใน `app-2.js`) บล็อกเธรดหลักแบบ 100% ทำให้ไม่สามารถสลับไปทำงานอื่นได้เลยจนกว่าเงื่อนไขจะเสร็จสิ้น
2.  **SLA/SLO Verification via Thresholds:**
    *   การตั้งค่าขีดจำกัดประสิทธิภาพในสคริปต์ K6 ช่วยให้เราวัดระดับการยอมรับประสิทธิภาพของระบบ (เช่น `http_req_duration < 500`) และระบบ CI/CD สามารถสั่งเบรกการ Deployment ได้ทันทีหากการอัปเดตโค้ดใหม่ส่งผลทำให้ความเร็วลดลงต่ำกว่ามาตรฐาน (Quality Gate)
3.  **Visual Metrics Analysis:**
    *   การประเมินประสิทธิภาพผ่านตัวชี้วัดสถิติ **P95** และ **P99** (95th & 99th Percentile) สะท้อนพฤติกรรมจริงของผู้ใช้งานปลายทางกลุ่มใหญ่ได้ดีกว่าค่าเฉลี่ยปกติ (Average/Mean) ซึ่งสามารถตรวจหาพฤติกรรมที่ผิดปกติเหล่านี้ได้อย่างรวดเร็วผ่านเว็บแดชบอร์ดของ K6
