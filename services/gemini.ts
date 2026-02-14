
import { GoogleGenAI, Type } from "@google/genai";
import { SpherePerson, Pin } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function generateSpaceContent(personName: string): Promise<{ bio: string, pins: Partial<Pin>[] }> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Generate a cyberpunk "living room" space description and 3 public pins for a person named ${personName} in a decentralized 3D grid world called NetSphere.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            bio: { type: Type.STRING },
            pins: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  content: { type: Type.STRING },
                  type: { type: Type.STRING, enum: ['review', 'meme', 'receipt', 'thought'] },
                },
                required: ['content', 'type']
              }
            }
          },
          required: ['bio', 'pins']
        }
      }
    });

    return JSON.parse(response.text);
  } catch (error) {
    console.error("Failed to generate space content", error);
    return {
      bio: "A mysterious traveler in the NetSphere grid.",
      pins: [
        { content: "Lost in the void.", type: "thought" },
        { content: "Trust the protocol.", type: "meme" }
      ]
    };
  }
}

export async function generateRandomPeople(count: number): Promise<SpherePerson[]> {
  const people: SpherePerson[] = [];
  const names = ["Aura", "Vex", "Echo", "Flux", "Nexus", "Cypher", "Koda", "Mina"];
  
  for (let i = 0; i < count; i++) {
    const name = names[i % names.length] + Math.floor(Math.random() * 100);
    people.push({
      id: `person-${i}`,
      did: `did:key:z${Math.random().toString(36).substring(7)}`,
      name,
      bio: "Initializing...",
      position: [
        (Math.random() - 0.5) * 40,
        (Math.random() - 0.5) * 5 + 2,
        (Math.random() - 0.5) * 40
      ],
      publicPins: [],
      color: `hsl(${Math.random() * 360}, 70%, 50%)`
    });
  }
  return people;
}
