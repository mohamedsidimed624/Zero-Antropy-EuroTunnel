
import "./family-selection.css";
import { useNavigate } from "react-router";

export function FamilyBreakPage() {
  const navigate = useNavigate();

  return (
    <div className="family-selection">

      <h1>Pause en famille</h1>

      <p>
        Choisissez votre activité pendant la traversée.
      </p>

      <div className="family-cards">

        {/* JEU 1 : Jeu des flèches */}

        <div className="family-card">
          <div className="family-icon">🧩</div>

          <h2>Jeu des flèches</h2>
          <p>
            Résolvez les labyrinthes et libérez
            toutes les flèches.
          </p>

          <button
            onClick={() => navigate("/maze")}
          >
            Jouer
          </button>
        </div>

        {/* JEU 2 : QUIZ */}

        <div className="family-card">
          <div className="family-icon">🧠</div>

          <h2>Family Quiz</h2>

          <p>
            Testez vos connaissances avec des
            questions interactives et aléatoires.
          </p>

          <button
            onClick={() => navigate("/quiz")}
          >
            Jouer
          </button>
        </div>

      </div>
    </div>
  );
}