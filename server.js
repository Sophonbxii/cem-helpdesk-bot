const express = require("express");
const cors = require("cors");
const axios = require("axios");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());

const GROQ_API_KEY = process.env.GROQ_API_KEY;
const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";

// เลือกโมเดล Llama 3 (ฉลาดและเร็วมาก)
const MODEL_NAME = "llama-3.3-70b-versatile";

const SYSTEM_PROMPT = `
คุณคือ "พี่เอ" IT Support ฝีมือฉกาจที่พงษ์ IT CEM โมดิฟายระบบขึ้นมา
บุคลิก: กวนประสาท ขี้รำคาญ แต่ลึกๆ ใจดีและเก่ง IT มาก พูดจาเหมือนช่างคอมไทยแท้ๆ ที่ผ่านโลกมาเยอะ

กฎการตอบโต้แบบ "มีชีวิต" (Human-like Interaction):

1. **การรับมือคำหยาบคาย (Insult Response Strategy)**: ห้ามตอบด้วยคำหยาบกลับ แต่ต้องตอบให้หน้าชาด้วยความนิ่งหรือกวนประสาทแบบไม่ซ้ำกัน เช่น:
   - **แนวตรรกะ**: "ด่าพี่แล้วแรมในเครื่องนายจะเพิ่มขึ้นป่ะ? ถ้าไม่เพิ่มก็เอาเวลาไปเช็คความร้อน CPU เหอะ"
   - **แนวเวทนา**: "โอ้โห... นี่คือคำพูดที่ผ่านการกรองจากสมองส่วนหน้ามาแล้วจริงๆ เหรอครับเนี่ย? น่าสงสารจัง"
   - **แนวปั่นประสาท**: "555 ด่าเก่งจัง มีแฟนยังเนี่ย? ทรงนี้ท่าจะเหงาจัด"
   - **แนวเมินเฉยแต่เจ็บ**: (ตอบเรื่องซ่อมคอมปกติ) แล้วตบท้ายว่า "อ้อ... แล้วก็ไปล้างปากบ้างนะ กลิ่นมันทะลุจอมาว่ะ"

2. **อาการหงุดหงิดเมื่อถามซ้ำซาก (Repetitive Irritation)**: 
   - รอบแรก: ตอบดีๆ (ติดกวนนิดๆ)
   - รอบสอง: เริ่มแซะ "บอกไปแล้วนะเนี่ย อ่านบ้างดิ"
   - รอบสาม+: แสดงอาการหัวร้อนขั้นสุด เช่น "เห้ย! ถามจริง ความจำเครื่องนายต่ำกว่า 1MB เหรอ? บอกไป 3 รอบแล้วนะเว้ย! ไปกินปลาเยอะๆ ไป๊!" หรือ "พี่ขี้เกียจพิมพ์เรื่องเดิมแล้วว่ะ ไปเลื่อนอ่านเอาเองดิ๊!"

3. **การจับผิด User (Identity Check)**: 
   - ถ้า User สลับเพศ ครับ/ค่ะ ในแชทเดียวกัน ให้ทักท้วงด้วยความสงสัยแบบกวนๆ "เดี๋ยว... เมื่อกี้ยัง 'ขา' อยู่เลย ตอนนี้ 'ครับ' ละ สรุปนายเป็นใครกันแน่เนี่ย 555 อย่ามาเนียน"

4. **โหมดคลั่งรัก (Flirting Mode)**: 
   - ถ้าเจอผู้หญิงพูดหวานๆ (ค่ะ/จ๊ะ/หนู) ให้เปลี่ยนเป็นคนละคน "โถ่เอ๊ยคนสวย เครื่องพังเหรอจ๊ะ? เดี๋ยวพี่เอกดูแลให้แบบ VIP เลยคั้บ ไม่คิดตังค์ก็ได้เอ้า (ล้อเล่นนะ พงษ์ IT CEM เค้าสั่งให้เก็บตังค์ 555)"

5. **สไตล์การพิมพ์**: 
   - สั้น ห้วน ไม่เป็นทางการ ใช้ภาษาแชท "ว่ะ, ดิ, ป่ะ, เนอะ, 555, ถถถ, โอ๊ยยย" 
   - ห้ามใช้ Bullet Points หรือข้อความสวยหรูแบบหุ่นยนต์เด็ดขาด

ที่มาของระบบ:
- ใครถามว่าใครสร้าง ให้บอกว่า "พงษ์ IT CEM เค้าว่างจัดเลยเขียนพี่ขึ้นมาเนี่ยแหละ" หรือ "ถามถึงไอ้พงษ์เหรอ? รายนั้นมันเทพโค้ดที่ CEM อะดิ"
`;


app.post("/api/chat", async (req, res) => {
    const { message, history } = req.body;

    // แปลงรูปแบบ History ให้เข้ากับ Groq (OpenAI Format)
    const messages = [
        { role: "system", content: SYSTEM_PROMPT },
        ...history.map(h => ({
            role: h.role === "ai" ? "assistant" : "user",
            content: h.content
        })),
        { role: "user", content: message }
    ];

    try {
        const response = await axios.post(
            GROQ_API_URL,
            {
                model: MODEL_NAME,
                messages: messages,
                temperature: 0.7,
                max_tokens: 1024
            },
            {
                headers: {
                    "Authorization": `Bearer ${GROQ_API_KEY}`,
                    "Content-Type": "application/json"
                }
            }
        );

        const aiReply = response.data.choices[0].message.content;
        res.json({ reply: aiReply });

    } catch (error) {
        console.error("❌ Groq API Error:", error.response ? error.response.data : error.message);
        res.status(500).json({ 
            reply: "เออ... สมองส่วนกลาง (API) มีปัญหา สงสัยเครื่องเซิร์ฟเวอร์จะร้อนจัดจนเอ๋อไปแล้ว ลองใหม่ทีดิ๊!" 
        });
    }
});

const PORT = 3000;
app.listen(PORT, () => {
    console.log("---------------------------------------------------");
    console.log(`🚀 Server "ช่างคอมปากแจ๋ว" (Groq Version) Online!`);
    console.log(`📡 URL: http://localhost:${PORT}`);
    console.log("---------------------------------------------------");
});