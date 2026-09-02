// import React from 'react'

import Hero from "../components/Hero"
import Year from "../components/Year"
import NewCollection from "../components/NewCollection"
import Team from "../components/MeetOurBestTeam"
import FurnitureDesign from "../components/FurnitureDesign"
import PinnedImageScroll from "../components/PinnedImageScroll"
import Achievements from "../components/Achievements"
import Shop from "../components/Shopsection"

const Home = () => {
  return (<div className="hidden-scrollbar">
    <Hero />
    <Year />
    <NewCollection />
    <FurnitureDesign />
    <PinnedImageScroll/>
    <Achievements />
    <Team />
    <Shop />
  </div>
  )
}

export default Home