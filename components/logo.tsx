type LogoProps = {
  variant?: "dark" | "light"
}

export function Logo({ variant = "dark" }: LogoProps) {
  const isLight = variant === "light"

  return (
    <span
      className={`text-xl font-bold tracking-tight ${
        isLight ? "text-white" : "text-stone-900"
      }`}
    >
      Sinopsis{" "}
      <span className={isLight ? "text-amber-300" : "text-amber-600"}>
        Coffee
      </span>
    </span>
  )
}