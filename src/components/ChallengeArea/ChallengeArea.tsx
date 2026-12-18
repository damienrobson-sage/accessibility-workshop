import style from "./ChallengeArea.module.css";

export function ChallengeAreaWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div className={style.challengeAreaWrapper}>{children}</div>;
}

export function ChallengeArea({ children }: { children: React.ReactNode }) {
  return <div className={style.challengeArea}>{children}</div>;
}

export function ValidationPane({
  buttonText = "Validate",
  children,
  handleValidate,
  disabled = false,
  pending = false,
}: {
  buttonText?: string;
  children: React.ReactNode;
  handleValidate: () => void;
  disabled?: boolean;
  pending?: boolean;
}) {
  return (
    <div className={style.validationPane}>
      <button
        type="button"
        className={style.validationButton}
        onClick={handleValidate}
        disabled={disabled}
        aria-disabled={pending || undefined}
      >
        {buttonText}
      </button>

      {children}
    </div>
  );
}
