import { TestimonialSlider } from "@/components/ui/testimonial-slider-1";
import { content } from "@/content";

// Real client reviews only, quoted with the client's permission. They're edited
// in the SYNCODE portal (Website → Testimonials); the section stays hidden on the
// homepage while the list is empty.
const reviews = content.testimonials.map((t, index) => ({
  id: index,
  name: t.name,
  affiliation: t.affiliation,
  quote: t.quote,
  imageSrc: t.image,
  thumbnailSrc: t.image,
}));

export const Testimonials = () => {
  if (reviews.length === 0) return null;

  return (
    <section className="bg-[#0a0a0a] w-full">
      <div className="mx-auto w-full max-w-[1180px] px-4 md:px-6">
        <TestimonialSlider reviews={reviews} />
      </div>
    </section>
  );
};

export default Testimonials;
