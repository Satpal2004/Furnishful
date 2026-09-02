// import React from 'react'
import ShopImage from '../assets/images/shop.png'

const ShopSection = () => {
  return (
    <section className="relative w-full h-screen overflow-hidden">

      {/* Store Title */}
      <div
        className="
          absolute
          top-20
          sm:top-10
          md:top-12
          lg:top-14
          xl:top-16
          left-0
          z-10
          w-full
          px-3
          sm:px-4
          text-center
        "
      >
        <h1
          className="
            font-[gildent]
            uppercase
            text-[#411900]
            leading-none
            text-4xl
            sm:text-6xl
            md:text-7xl
            lg:text-8xl
            xl:text-[200px]
          "
        >
          Visit our Store
        </h1>
      </div>

      {/* Mobile Description */}
      <div
        className="
          absolute
          flex
          lg:hidden
          top-1/2
          left-1/2
          -translate-x-1/2
          -translate-y-1/2
          w-full
          max-w-85
          px-4
          text-justify
          z-10
        "
      >
        <h1 className="text-sm leading-relaxed">
          Lorem ipsum dolor sit amet consectetur adipisicing elit.
          Fugit laboriosam deleniti, beatae enim molestias vitae
          corrupti itaque modi soluta possimus fugiat sequi voluptas
          quam atque alias harum blanditiis dicta quas doloremque
          voluptatum cumque sunt repellendus, nam magni? Lorem, ipsum dolor sit amet consectetur adipisicing elit. Aliquam nulla natus dolorum labore vel, voluptatem rem consectetur praesentium aliquid fuga beatae obcaecati inventore alias? Dignissimos necessitatibus minus numquam, voluptate impedit dolores alias assumenda nulla ea labore commodi unde temporibus dolorem laborum ipsum! Voluptatum quis esse velit quas a, dolorum totam earum repellat natus recusandae, assumenda sint!
        </h1>
      </div>

      {/* Store Image */}
      <div
        className="
          absolute
          bottom-0
          left-0
          z-20
          w-full
          flex
          justify-center
          items-end
        "
      >
        <img
          src={ShopImage}
          alt="Shop"
          className="
            block
            w-[150%]
            sm:w-[120%]
            md:w-full
            lg:w-full
            xl:w-full
            max-w-none
            h-auto
            object-contain
            object-bottom
          "
        />
      </div>

    </section>
  )
}

export default ShopSection;