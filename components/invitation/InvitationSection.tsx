import InvitationCard from "./InvitationCard";
import styles from "./InvitationCard.module.css";
import { invitation } from "@/content/invitation";

export default function InvitationSection() {
  return (
    <section id="invitation" tabIndex={-1} aria-label="Wedding invitation" className={styles.section}>
      <InvitationCard content={invitation} reducedMotion={false} />
    </section>
  );
}
