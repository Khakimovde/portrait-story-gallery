import updatingArt from "@/assets/app-updating.png.asset.json";

export default function UpdateOnly() {
  return (
    <main className="update-only-screen" aria-label="Ilova yangilanmoqda">
      <img
        src={updatingArt.url}
        alt="Ilova yangilanmoqda"
        width={941}
        height={1674}
        className="update-only-art"
        draggable={false}
      />
    </main>
  );
}
