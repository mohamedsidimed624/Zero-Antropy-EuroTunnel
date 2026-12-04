
import "./family-selection.css";
import { useNavigate } from "react-router";

import { ROUTES } from "@/constants";
import { useLanguage } from "@/features/language";

const copy = {
  fr: {
    title: "Pause en famille",
    intro: "Choisissez votre activité pendant la traversée.",
    mazeTitle: "Jeu des flèches",
    mazeText: "Résolvez les labyrinthes et libérez toutes les flèches.",
    quizTitle: "Family Quiz",
    quizText: "Testez vos connaissances avec des questions interactives et aléatoires.",
    trainText: "Pilotez la navette dans le tunnel, évitez les obstacles et répondez aux quiz.",
    play: "Jouer",
  },
  en: {
    title: "Family break",
    intro: "Choose your activity for the crossing.",
    mazeTitle: "Arrow puzzle",
    mazeText: "Solve the mazes and free every arrow.",
    quizTitle: "Family Quiz",
    quizText: "Test your knowledge with random, interactive questions.",
    trainText: "Drive the shuttle through the tunnel, dodge obstacles and answer quizzes (in French).",
    play: "Play",
  },
};

export function FamilyBreakPage() {
  const navigate = useNavigate();
  const { language } = useLanguage();
  const text = copy[language];

  return (
    <div className="family-selection">

      <h1>{text.title}</h1>

      <p>{text.intro}</p>

      <div className="family-cards">

        {/* JEU 1 : Jeu des flèches */}

        <div className="family-card">
          <div className="family-icon" aria-hidden="true">🧩</div>

          <h2>{text.mazeTitle}</h2>
          <p>{text.mazeText}</p>

          <button
            type="button"
            onClick={() => void navigate(ROUTES.familyMaze)}
          >
            {text.play}
          </button>
        </div>

        {/* JEU 2 : QUIZ */}

        <div className="family-card">
          <div className="family-icon" aria-hidden="true">🧠</div>

          <h2>{text.quizTitle}</h2>

          <p>{text.quizText}</p>

          <button
            type="button"
            onClick={() => void navigate(ROUTES.familyQuiz)}
          >
            {text.play}
          </button>
        </div>

        {/* JEU 3 : jeu du train */}

        <div className="family-card">
          <div className="family-icon" aria-hidden="true">🚄</div>

          <h2>Shuttle Rush</h2>

          <p>{text.trainText}</p>

          <button
            type="button"
            onClick={() => void navigate(ROUTES.familyTrain)}
          >
            {text.play}
          </button>
        </div>

      </div>
    </div>
  );
}
