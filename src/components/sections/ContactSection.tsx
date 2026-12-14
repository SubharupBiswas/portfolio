import Link from 'next/link';

// Use the verified form on the contact route for embedded calls to action.
export function ContactSection() {
  return (
    <section id="contact" className="section-container section-padding">
      <h2 className="section-title">Get in touch</h2>
      <Link href="/contact" className="btn-primary">Send a message</Link>
    </section>
  );
}
