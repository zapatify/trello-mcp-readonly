# trello-mcp-readonly

A Trello [MCP](https://modelcontextprotocol.io) server that is **read-only by
construction** — there is no write, update, delete, or archive tool anywhere
in this codebase. Not a config flag. Not an honor system. Absent from the
code entirely.

Every other Trello MCP server on the landscape ships a large write surface
(create/update/delete/archive boards, lists, cards, checklists, attachments)
and treats "read-only" as an optional env flag, where it's supported at all.
This one can't write to Trello even if you wanted it to.

## Tools

| Tool | Returns |
|---|---|
| `list_boards` | `[{id, name, url}]` for every board the token can see (or `TRELLO_ALLOWED_BOARD_IDS`, if set) |
| `get_board` | Board detail (`id`, `name`, `url`) plus its open lists |
| `get_list_cards` | `[{id, name, desc, url, labels, due}]` for the cards in a list |
| `get_card` | Full card detail: description, labels, due date, members, checklists |
| `get_card_comments` | Comment history on a card |
| `search_cards` | Cards matching a query string, scoped to the account (or `TRELLO_ALLOWED_BOARD_IDS`) |

### Example prompts

- "List my Trello boards."
- "What's in the 'In Progress' list on the Streamline board?"
- "Show me the full detail on card abc123, including checklists."
- "Who commented on the 'Fix invoice rounding' card?"
- "Search my boards for cards mentioning 'load status'."

## Install

### Claude Code

```bash
claude mcp add trello-readonly -e TRELLO_API_KEY=your-key -e TRELLO_TOKEN=your-token -- npx github:zapatify/trello-mcp-readonly
```

### Claude Desktop / Cursor

Add to your MCP server config:

```json
{
  "mcpServers": {
    "trello-readonly": {
      "command": "npx",
      "args": ["github:zapatify/trello-mcp-readonly"],
      "env": {
        "TRELLO_API_KEY": "your-key",
        "TRELLO_TOKEN": "your-token"
      }
    }
  }
}
```

## Getting your API key and token

Trello ties API keys to a Power-Up, even for personal REST API use — visiting
`trello.com/app-key` alone no longer hands you a key.

1. Go to the [Power-Up Admin Portal](https://trello.com/power-ups/admin) while
   logged in to Trello, and create a new Power-Up (any name — you're not
   building or publishing anything, this just registers a key holder).
2. Open that Power-Up's **API Key** tab and click **Generate a new API Key**.
   That's `TRELLO_API_KEY`.
3. On the same page, click the **Token** link next to your new API key to
   generate a token, or build the authorize URL yourself (replace
   `YOUR_API_KEY`):

   ```
   https://trello.com/1/authorize?expiration=never&scope=read&response_type=token&key=YOUR_API_KEY
   ```

   Approve access. The token shown is `TRELLO_TOKEN`. Note that `scope=read`
   is requested explicitly — this server only ever needs read access.
4. Export both as environment variables wherever your MCP client inherits
   its environment from (e.g. `~/.zshrc`), or set them in your client's MCP
   server config directly.

## Configuration

| Variable | Required | Description |
|---|---|---|
| `TRELLO_API_KEY` | Yes | From step 1 above |
| `TRELLO_TOKEN` | Yes | From step 2 above |
| `TRELLO_ALLOWED_BOARD_IDS` | No | Comma-separated board IDs. When set, `list_boards` and `search_cards` restrict their results to these boards. Unset means "every board this token can see." |

## Security

- Credentials are read from `process.env` only — never logged, never echoed
  in tool output, never written to a config file or this repo.
- Request a read-only Trello token (`scope=read` in the authorize URL above).
  Even with a broader-scoped token, this server has no code path that can
  mutate Trello state.

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md).

## License

MIT — see [LICENSE](./LICENSE).
