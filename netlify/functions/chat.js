// netlify/functions/chat.js
const { OpenAI } = require("openai");

exports.handler = async function(event, context) {
    // Hanya izinkan method POST
    if (event.httpMethod !== "POST") {
        return { statusCode: 405, body: "Method Not Allowed" };
    }

    // Ambil pesan dari frontend
    const { message } = JSON.parse(event.body);

    // Inisialisasi client sesuai dengan kode kamu
    const client = new OpenAI({
        baseURL: "https://router.huggingface.co/v1",
        apiKey: process.env.HF_TOKEN, // Pastikan nama env variable di Netlify adalah HF_TOKEN
    });

    try {
        const chatCompletion = await client.chat.completions.create({
            model: "deepseek-ai/DeepSeek-V4-Flash:novita",
            messages: [
                // Optional: Kamu bisa menambahkan context/system prompt agar AI tahu perannya
                { 
                    role: "system", 
                    content: "Anda adalah asisten virtual yang ramah. Tugas Anda adalah membantu pengunjung web Portal IPM (Indeks Pembangunan Manusia) Indonesia." 
                },
                { 
                    role: "user", 
                    content: message 
                },
            ],
        });

        // Ambil teks balasan dari DeepSeek
        const reply = chatCompletion.choices[0].message.content;

        return {
            statusCode: 200,
            body: JSON.stringify({ reply: reply })
        };
    } catch (error) {
        console.error("Error AI:", error);
        return { 
            statusCode: 500, 
            body: JSON.stringify({ error: "Gagal terhubung ke DeepSeek." }) 
        };
    }
};