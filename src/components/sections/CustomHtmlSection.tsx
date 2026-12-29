import React from 'react';
import { PageSection } from '../../types';
import { Reveal } from '../motion/MotionPrimitives';

interface CustomHtmlSectionProps {
  section: PageSection;
}

export function CustomHtmlSection({ section }: CustomHtmlSectionProps) {
  const htmlContent = section.config?.html || '';

  if (!htmlContent) {
    return null;
  }

  return (
    <section className="overflow-hidden bg-white py-16 sm:py-20">
      <div className="public-container">
        <Reveal>
          <div className="public-card overflow-hidden p-6 sm:p-10">
            <div
              className="prose max-w-none overflow-hidden"
              dangerouslySetInnerHTML={{ __html: htmlContent }}
            />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
export default CustomHtmlSection;
