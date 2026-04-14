/**
 * Voyage AI client for generating embeddings
 * Uses voyage-3.5 model with 1024-dimensional vectors
 */

const VOYAGE_API_ENDPOINT = "https://api.voyageai.com/v1/embeddings";
const VOYAGE_MODEL = "voyage-3.5";
const MAX_BATCH_SIZE = 128;

interface VoyageEmbeddingResponse {
  object: string;
  data: Array<{
    object: string;
    embedding: number[];
    index: number;
  }>;
  model: string;
  usage: {
    total_tokens: number;
  };
}

/**
 * Generate a single embedding for text
 * @param text - Text to embed
 * @param inputType - "document" for task content, "query" for search queries
 * @returns 1024-dimensional float array
 */
export async function generateEmbedding(
  text: string,
  inputType: "document" | "query"
): Promise<number[]> {
  const embeddings = await generateEmbeddings([text], inputType);
  return embeddings[0];
}

/**
 * Generate embeddings for multiple texts in batch
 * @param texts - Array of texts to embed (max 128)
 * @param inputType - "document" for task content, "query" for search queries
 * @returns Array of 1024-dimensional float arrays
 */
export async function generateEmbeddings(
  texts: string[],
  inputType: "document" | "query"
): Promise<number[][]> {
  if (texts.length === 0) {
    return [];
  }

  if (texts.length > MAX_BATCH_SIZE) {
    throw new Error(
      `Batch size ${texts.length} exceeds maximum of ${MAX_BATCH_SIZE}`
    );
  }

  const apiKey = process.env.VOYAGE_API_KEY;
  if (!apiKey) {
    throw new Error("VOYAGE_API_KEY environment variable is not set");
  }

  try {
    const response = await fetch(VOYAGE_API_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        input: texts,
        model: VOYAGE_MODEL,
        input_type: inputType,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(
        `Voyage API error (${response.status}): ${errorText}`
      );
    }

    const data: VoyageEmbeddingResponse = await response.json();

    // Sort by index to ensure correct order
    const sortedData = data.data.sort((a, b) => a.index - b.index);
    return sortedData.map((item) => item.embedding);
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`Failed to generate embeddings: ${error.message}`);
    }
    throw error;
  }
}
