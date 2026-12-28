import { useState, useEffect } from "react";
import "./App.css";
import { getLinks } from "./api/api.ts";
import type { Link } from "../types/types.ts";
import LinksTable from "./LinksTable.tsx";
import Form from "./Form.tsx";

function App() {
  const [links, setLinks] = useState<Link[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<Error>();

  const handleCreated = (link: Link) => {
    setLinks((prev) => [link, ...prev]);
  };
  useEffect(() => {
    const linkHandler = async () => {
      try {
        setLoading(true);
        const data = await getLinks();
        setLinks(data);
      } catch (error) {
        if (error instanceof Error) {
          setError(error);
          console.error("Error: ", error.message);
        }
      } finally {
        setLoading(false);
      }
    };

    linkHandler();
  }, []);

  return (
    <>
      {loading && <>Loading ...</>}
      {error && <>{error.message}</>}
      {!loading && !error && links.length === 0 && <>No Links yet</>}
      {!loading && links.length > 0 && <LinksTable links={links} />}

      <Form onCreated={handleCreated} />
    </>
  );
}

export default App;
