import {
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from "@mui/material";
import type { Link } from "../types/types";
import { CopyButton } from "./CopyButton";
interface LinkTableProps {
  links: Link[];
}

export default function LinksTable({ links }: LinkTableProps) {
  return (
    <TableContainer component={Paper}>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>URL</TableCell>
            <TableCell>Code</TableCell>
            <TableCell>Hits</TableCell>
            <TableCell>Created At</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {links.map((link) => (
            <TableRow key={link.code}>
              <TableCell
                title={link.url}
                sx={{
                  maxWidth: 200,
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                <a href={link.url} target="_blank" rel="noopener noreferrer">
                  {link.url}
                </a>
              </TableCell>
              <TableCell>
                <a
                  href={"/" + link.code}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {link.code}
                </a>
                <CopyButton
                  textToCopy={window.location.origin + "/" + link.code}
                />
              </TableCell>
              <TableCell>{link.hits}</TableCell>
              <TableCell>
                {new Date(link.created_at).toLocaleString()}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
