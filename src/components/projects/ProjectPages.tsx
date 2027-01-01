import type { Project } from "@/data/resume";
import { LinkRow } from "@/components/ui/Glass";
import { PhotoWall } from "@/components/ui/PhotoWall";
import { EndlessSite } from "./EndlessSite";
import { SilkCanvas } from "./SilkCanvas";
import styles from "./projects.module.scss";

export function ProjectPages({ project, seed, live }: { project: Project; seed: number; live: boolean }) {
  return (
    <>
      <div className={`${styles.stage} ${project.photos ? styles.tallStage : ""}`}>
        {project.endless
          ? <EndlessSite live={live} />
          : <SilkCanvas palette={project.palette} seed={seed} live={live} />}
        {project.photos && <PhotoWall photos={project.photos} />}
        {project.headline && <p className={`${styles.headline} ${project.endless ? styles.busy : ""}`}>{project.headline}</p>}
      </div>

      <div className={styles.text}>
        <p className={styles.meta}>
          {project.context && <span className={styles.context}>{project.context}</span>}
          <span>{project.dates}</span>
        </p>
        <h3 className={styles.name}>{project.name}</h3>
        {project.tagline && <p className={styles.tagline}>{project.tagline}</p>}
        <ul className={styles.points}>
          {project.points.map((point) => <li key={point}>{point}</li>)}
        </ul>
        <ul className={styles.utilized} aria-label={`Utilized in ${project.name}`}>
          {project.utilized.map((tool) => <li key={tool}>{tool}</li>)}
        </ul>
        <LinkRow links={project.links} owner={project.name} />
      </div>
    </>
  );
}
