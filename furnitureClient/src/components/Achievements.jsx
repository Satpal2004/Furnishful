import "./Achievements.css";

const testimonials = [
  {
    name: "John Doe",
    message:
      "Its a great experience to get the wardrobe form xyz dealer. I am very happy to connect with them. Thank You Xyz.",
    image: "src/assets/images/port1.jpg",
  },
  {
    name: "Priyanka",
    message:
      "Its a great experience to get the wardrobe form xyz dealer. I am very happy to connect with them. Thank You Xyz.",
    image: "src/assets/images/port2.jpg",
  },
  {
    name: "Rusties",
    message:
      "Its a great experience to get the wardrobe form xyz dealer. I am very happy to connect with them. Thank You Xyz.",
    image: "src/assets/images/port3.jpg",
  },
  {
    name: "Neclolas",
    message:
      "Its a great experience to get the wardrobe form xyz dealer. I am very happy to connect with them. Thank You Xyz.",
    image: "src/assets/images/port5.jpg",
  },
  {
    name: "Javier Travis",
    message:
      "Its a great experience to get the wardrobe form xyz dealer. I am very happy to connect with them. Thank You Xyz.",
    image: "src/assets/images/port4.jpg",
  },
  {
    name: "Ridhima Kamron",
    message:
      "Its a great experience to get the wardrobe form xyz dealer. I am very happy to connect with them. Thank You Xyz.",
    image: "src/assets/images/port2.jpg",
  },
  {
    name: "Ridhima Kamron",
    message:
      "Its a great experience to get the wardrobe form xyz dealer. I am very happy to connect with them. Thank You Xyz.",
    image: "src/assets/images/port4.jpg",
  },
  {
    name: "Ridhima Kamron",
    message:
      "Its a great experience to get the wardrobe form xyz dealer. I am very happy to connect with them. Thank You Xyz.",
    image: "src/assets/images/port1.jpg",
  },
  {
    name: "Ridhima Kamron",
    message:
      "Its a great experience to get the wardrobe form xyz dealer. I am very happy to connect with them. Thank You Xyz.",
    image: "src/assets/images/port4.jpg",
  },
  {
    name: "Ridhima Kamron",
    message:
      "Its a great experience to get the wardrobe form xyz dealer. I am very happy to connect with them. Thank You Xyz.",
    image: "src/assets/images/port5.jpg",
  },
];

const Achievements = () => {
  const handleMouseMove = (e) => {
    const testimonial = e.currentTarget;
    const image = testimonial.querySelector(".testimonial-hover-image");

    const rect = testimonial.getBoundingClientRect();

    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    image.style.left = `${x}px`;
    image.style.top = `${y}px`;
  };

  const handleMouseEnter = (e) => {
    e.currentTarget.classList.add("is-hovered");
  };

  const handleMouseLeave = (e) => {
    e.currentTarget.classList.remove("is-hovered");
  };

  return (
    <section id="contact" className="achievements">

      <h2 className="achievements-title">
        Look our Achievements
      </h2>

      <div className="achievement-stats">

        <div className="stat">
          <span className="stat-number">1200+</span>
          <span className="stat-label">Products</span>
        </div>

        <div className="stat">
          <span className="stat-number">6000+</span>
          <span className="stat-label">Happy Clients</span>
        </div>

        <div className="stat">
          <span className="stat-number">200+</span>
          <span className="stat-label">Partners</span>
        </div>

      </div>

      <div className="testimonials">

        {testimonials.map((testimonial, index) => (
          <div
            className="testimonial hover:bg-[#411900] hover:text-[#f0ddbc] transition:transform ease-in-out duration-600"
            key={index}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
            onMouseMove={handleMouseMove}
          >

            <div className="testimonial-name flex items-center">
              {testimonial.name}
              {/* <div className="h-px w-10 bg-black"></div> */}
            </div>

            

            <div className="testimonial-message">
              {testimonial.message}
            </div>

            {/* Hover Image */}
            <img
              className="testimonial-hover-image"
              src={testimonial.image}
              alt=""
            />

          </div>
        ))}

      </div>

    </section>
  );
};

export default Achievements;