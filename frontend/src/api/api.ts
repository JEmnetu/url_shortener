import type { Link } from "../../types/types";
interface CreatePostPayload {
  url: string;
}

export const getLinks = async (): Promise<Link[]> => {
  const response = await fetch("/api/links");

  if (!response.ok) {
    throw new Error(`HTTP error! Status: ${response.status}`);
  }

  const data: Link[] = await response.json();
  return data;
};

export const createLink = async (url: string): Promise<Link> => {
  const payload: CreatePostPayload = { url: url };
  const response = await fetch("/api/links", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    let message = `HTTP error! Status: ${response.status}`;

    try {
      const body = await response.json();
      if (typeof body.error === "string") {
        message = body.error;
      }
    } catch {
      throw new Error("Something went wrong: " + response.status);
    }

    throw new Error(message);
  }
  return response.json();
};
