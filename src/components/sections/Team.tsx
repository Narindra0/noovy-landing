import { OptimizedImage } from '@/components/ui/OptimizedImage';
import { Reveal } from '@/components/ui/Reveal';
import { SectionHeader } from '@/components/ui/SectionHeader';
import type { TeamMember } from '@/data/types';
import type { Dictionary } from '@/i18n';

interface TeamProps {
  t: Dictionary['team'];
  members: TeamMember[];
}

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

/**
 * Présentation éditoriale et aérée de l'équipe :
 * portraits plein cadre arrondis (ou initiales si la photo est à venir)
 * et typographie épurée directement dessous.
 */
export function Team({ t, members }: TeamProps) {
  if (!members.length) return null;

  return (
    <section
      id="equipe"
      aria-labelledby="team-title"
      className="border-t border-line bg-surface py-28 lg:py-36"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <Reveal>
          <SectionHeader
            titleId="team-title"
            eyebrow={t.eyebrow}
            title={t.title}
            subtitle={t.subtitle}
          />
        </Reveal>

        <div className="mt-16 grid grid-cols-1 gap-10 sm:grid-cols-2 lg:mt-20 lg:max-w-4xl lg:gap-8">
          {members.map((member, idx) => (
            <Reveal key={member.id} delay={idx * 70}>
              <article className="group">
                <div className="aspect-[4/5] w-full overflow-hidden rounded-[26px] border border-line bg-[#EAE6DE]">
                  {member.photo ? (
                    <OptimizedImage
                      src={member.photo}
                      alt={member.photoAlt ?? member.name}
                      width={800}
                      height={1000}
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      className="object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div
                      aria-hidden="true"
                      className="flex h-full w-full items-center justify-center bg-gradient-to-br from-indigo/15 via-canvas-alt to-turquoise/15 font-display text-6xl font-semibold tracking-[-0.04em] text-ink/75 sm:text-7xl"
                    >
                      {initials(member.name)}
                    </div>
                  )}
                </div>
                <div className="mt-4 px-0.5">
                  <h3 className="font-display text-lg font-semibold tracking-[-0.02em] text-ink">
                    {member.name}
                  </h3>
                  <p className="mt-0.5 text-sm font-medium text-accent-indigo">
                    {member.role}
                  </p>
                  {member.specialty && (
                    <p className="mt-1 text-xs text-muted">{member.specialty}</p>
                  )}
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
