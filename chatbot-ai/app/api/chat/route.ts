import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import axios from "axios";

const prisma = new PrismaClient();

export async function POST(request: Request) {
  const { message, userId } = await request.json();

  try {
    // Appel à Hugging Face (utilisez un modèle conversationnel comme blenderbot)
    const response = await axios.post(
      "https://api-inference.huggingface.co/models/facebook/blenderbot-400M-distill",
      { inputs: message },
      { headers: { Authorization: `Bearer ${process.env.HUGGINGFACE_API_KEY}` } }
    );

    const aiResponse = response.data[0]?.generated_text || "Désolé, pas de réponse.";

    // Sauvegarde dans la BD
    const conversation = await prisma.conversation.create({
      data: {
        message,
        response: aiResponse,
        userId: userId ? parseInt(userId) : null,
        timestamp: new Date(),
      },
    });

    return NextResponse.json({ response: aiResponse, conversationId: conversation.id });
  } catch (error) {
    console.error("Erreur :", error);
    return NextResponse.json({ error: "Erreur lors de la génération" }, { status: 500 });
  }
}