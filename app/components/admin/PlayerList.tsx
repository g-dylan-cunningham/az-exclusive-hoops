import type { Player } from "./types";
import { formatHandle } from "./utils";

export function PlayerList(props: {
  players: Player[];
  query: string;
  onQuery: (query: string) => void;
  onEdit: (player: Player) => void;
}) {
  return (
    <div className="admin-list">
      <div className="list-header">
        <h2>Players</h2>
        <input
          value={props.query}
          onChange={(event) => props.onQuery(event.target.value)}
          placeholder="Search players"
        />
      </div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>IG</th>
              <th>Position</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {props.players.map((player) => (
              <tr key={player.player_id}>
                <td>{player.name}</td>
                <td>{formatHandle(player.instagram_handle)}</td>
                <td>{player.position}</td>
                <td>{player.status}</td>
                <td>
                  <button
                    type="button"
                    className="text-button"
                    onClick={() => props.onEdit(player)}
                  >
                    Edit
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
