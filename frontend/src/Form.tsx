import { useState } from "react";
import { createLink } from "./api/api";
import type { Link } from "../types/types";

// fix this
interface HandleCopyProps {
  onCreated: (link: Link) => void;
}

export default function Form({ onCreated }: HandleCopyProps) {
  const handleSubmit = async () => {
    console.log(url);
    try {
      setLoading(true);
      //   await createLink(url);
      onCreated(await createLink(url));
    } catch (err) {
      setLoading(false);
      if (err instanceof Error) {
        setError(err.message);
        console.error(err);
      } else {
        setError("Submission Error");
      }
    } finally {
      setLoading(false);
    }
  };

  const [url, setUrl] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  return (
    <>
      <form action={handleSubmit}>
        <input
          disabled={loading}
          type="text"
          placeholder="Enter URL"
          onChange={(e) => {
            e.preventDefault();
            setError(null);
            setUrl(e.target.value);
          }}
        />
        {error && <p style={{ color: "red", fontSize: "1em" }}>{error}</p>}
        <input type="submit" value="Submit URL" disabled={loading} />
      </form>
    </>
  );
}
