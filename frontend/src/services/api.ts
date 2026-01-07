const API_URL = "http://localhost:8000/api";

export interface Question {
  question: string;
  answer: string;
  distractors: string[];
  difficulty: "easy" | "medium" | "hard";
  explanation?: string;
}

export const api = {
  extractText: async (file: File): Promise<{ text: string, filename: string }> => {
    const formData = new FormData();
    formData.append("file", file);

    const res = await fetch(`${API_URL}/extract/`, {
      method: "POST",
      body: formData,
    });

    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || "Extraction failed");
    }

    return res.json();
  },

  generateQuiz: async (
    params: { text?: string, topic?: string, amount: number, difficulty: string }
  ): Promise<{ questions: Question[] }> => {
    console.log(`[API] Generating quiz with params:`, params);
    try {
      const res = await fetch(`${API_URL}/generate/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(params),
      });

      if (!res.ok) {
        const errText = await res.text();
        console.error("[API] Generation failed:", res.status, res.statusText, errText);
        let errJson;
        try { errJson = JSON.parse(errText); } catch (e) { errJson = { detail: errText }; }
        throw new Error(errJson.detail || "Generation failed");
      }

      const data = await res.json();
      console.log("[API] Generation success:", data);
      return data;
    } catch (error) {
      console.error("[API] Fetch error:", error);
      throw error;
    }
  }
};
