/**
 * Reviews couples left for Fourfold Pictures on Wezoree, in their own words (unedited, spelling
 * included). `quote` is a line lifted verbatim from the review and set large.
 */
export type Testimonial = {
  /** Reviewer, as signed on Wezoree. */
  name: string;
  quote: string;
  /** The full review, one string per paragraph. */
  review: readonly string[];
};

export const WEZOREE_REVIEWS_URL =
  "https://wezoree.com/in/vendors/profile/12376-photographers-fourfold-pictures/reviews/";

/** The line lit word by word at the top of the page (Radhika & Mahir). */
export const FEATURED_QUOTE =
  "They didn’t just document our day, they told our story with *artistry and heart.*";

export const TESTIMONIALS: readonly Testimonial[] = [
  {
    name: "Radhika & Mahir",
    quote: "Gaurav is a true artist.",
    review: [
      "Words truly cannot express how grateful we are for Gaurav and the entire team at Fourfold Pictures. During a weekend as special and emotional as a wedding, it’s so easy to get swept up in the moment, and that’s exactly why you need experts like Gaurav by your side. They captured the magic of our wedding so beautifully and effortlessly, and we honestly couldn’t have asked for anything more perfect.",
      "Gaurav is a true artist. You feel it through his calm presence, his incredible attention to detail, and the thoughtful vision he brings to every frame. There’s a quiet confidence about him that instantly puts you at ease, and that energy carries through the entire team.",
      "Working with Gaurav never felt transactional, it felt like working with a friend. It was natural, easy, and just made sense. After our very first meeting, we felt completely comfortable giving him and his team full creative control because he didn’t just hear our ideas, he elevated them. Gaurav went above and beyond, collaborating seamlessly with our planners and décor team to ensure the aesthetic and themes we envisioned came to life in the most beautiful way.",
      "We couldn’t be more thankful to have had Gaurav and the Fourfold team as part of our wedding. They didn’t just document our day, they told our story with artistry and heart. Thanks to them, we’re able to relive the most special moments of our wedding over and over again through their incredible work.",
      "This is the team you want on your big day, and we couldn’t recommend them enough!",
    ],
  },
  {
    name: "Navina Mathew",
    quote:
      "It truly felt like they were part of the wedding celebrating right alongside us.",
    review: [
      "Choosing Fourfold pictures was hands down the best decision we made for our wedding week. From the very beginning, Gaurav and Priyanka’s passion for photography was obvious. They were always responsive, honest, and took the time to help us meticulously plan our events.",
      "Managing a complex schedule with multiple events, tight timelines, and impromptu location changes is no easy feat, but this team made it look completely effortless. They even seamlessly navigated two weddings in one day across two different locations! Throughout it all, they were incredibly energetic, lively, and brought a wonderful presence that made us feel so excited. It truly felt like they were part of the wedding celebrating right alongside us.",
      "As a bride, I felt incredibly supported and taken care of. They made sure I actually had time to sit, chill, and catch my breath before my entrances, which completely put me at ease. We had absolute trust in their vision. They gave us excellent guidance on poses and directed shots perfectly. They weren’t afraid to give honest, expert advice to ensure everything looked best on camera—for example, they suggested my husband and I enter the reception from the same side rather than opposite sides, and they were 100% right!",
      "Their attention to detail is unmatched, and they were always on the lookout for the next best shot while remaining completely professional, punctual, and quick on their feet. What blew us away the most was their willingness to go the extra mile. When I wanted a few more pictures after our photoshoot, they happily obliged. Even on the wedding day, when I realized I forgot a solo shot with my sister, the team literally stopped their exit to come back and capture it for me.",
      "If you want a photography team that is talented, professional, fiercely dedicated, and genuinely cares about you and how the day goes - book them!",
    ],
  },
  {
    name: "Kiren James",
    quote:
      "The photos don’t just show what happened, they reflect how the days felt.",
    review: [
      "We first met Gaurav in Delhi, and from that moment we felt completely at ease. He and Priyanka had a genuine enthusiasm and team spirit that immediately stood out, and their story is as inspiring as their work. As we moved into planning, our video calls felt conversational rather than transactional and it was clear they truly cared about getting things right for us.",
      "What we didn’t expect was just how pivotal they would be in making the whole wedding click (no pun intended!) Planning a celebration in a foreign country comes with plenty of logistical surprises, and Gaurav and Priyanka were there for all of it. They communicated brilliantly with our vendors, helped us navigate tricky moments, and were always just a call away. Their calmness made everything feel manageable.",
      "Over the wedding weekend, they blended in naturally with our friends and family. They were warm, respectful, and genuinely fun to have around. They celebrated with us, shared in the good vibes, and somehow managed to be everywhere without ever feeling intrusive. Although both of us can be a little camera shy, Gaurav and Priyanka nudged us out of our comfort zone in the best possible way and we felt completely safe in their hands.",
      "We trusted their vision completely, and looking back, the moments they guided us into have become some of our favourite memories. Their eye for detail is incredible; they notice beauty in the surroundings that we would otherwise overlook. The photos don’t just show what happened, they reflect how the days felt. We’re so grateful to have had them with us for such an important moment in our lives, and we’re inspired by the quality, care, and professionalism of their work. Thank you, Gaurav, Priyanka, and the entire Fourfold team.",
    ],
  },
  {
    name: "Rahil Hussain",
    quote:
      "It felt something like reuniting with long time friends than meeting for the first time.",
    review: [
      "Wow! We loved every minute of having Gaurav and Priyanka shoot our wedding. From minute 1 they put us at ease immediately, it felt something like reuniting with long time friends than meeting for the first time.",
      "They became more than vendors to us, helping with my outfits and interacting with our guests. Their ideas and styling were also second to none, you can tell they are masters at their craft with some previews we have been shown and we truly cannot wait for the outcome!",
      "I am so happy we chose them and would recommend Fourfolds again and again to friends and family moving forward. If you want the best, go with Fourfold pictures!",
    ],
  },
  {
    name: "Priyanka Shah",
    quote: "They instinctively knew which moments to capture.",
    review: [
      "Working with Four Folds for our wedding photography and videography was one of the best decisions we made.",
      "Since we live in Southern California and the Four Folds team is based in Bombay, we only had a couple of Zoom calls before our wedding weekend. Despite the distance and limited time together beforehand, they quickly understood our vision, personalities, and what was important to us.",
      "We first met the team in person on the day of our first event, just before an offsite photoshoot. Within minutes, they made us feel comfortable and at ease. What could have felt awkward with a team we’d never met before instead felt completely natural.",
      "Throughout the weekend, they were incredibly talented, patient, kind, and professional. Indian weddings move fast, and there are countless moments happening at once, but Four Folds never missed a beat. They instinctively knew which moments to capture—from the major milestones to the candid interactions, emotions, and family moments that make a wedding so special.",
      "One thing we especially appreciated was that they had a team of photographers covering the weekend, which meant they were able to thoughtfully capture not only us as the couple, but also our families, friends, and guests. Looking through the images we’ve already seen, it’s clear how intentional they were about documenting everyone’s experience, not just our own.",
      "While we haven’t yet received our full gallery of edited photos and films, the previews, raw footage, and images we’ve seen so far have been incredibly impressive and have made us even more excited for the final deliverables.",
      "We also loved their use of Samaro AI technology. Our guests were able to find photos of themselves within 24 hours of the events, which was such a fun surprise and something people were talking about all weekend. It allowed everyone to relive the celebrations almost immediately and added an extra layer of excitement to the experience.",
      "Most importantly, Four Folds made us feel cared for throughout the entire process. They brought a calm, enthusiastic, and thoughtful presence to every interaction and were a pleasure to work with from start to finish.",
      "If you’re considering Four Folds, especially as a destination couple planning from afar, we highly recommend them. Based on our experience so far, they are exceptionally talented storytellers, wonderful people, and true professionals, and we cannot wait to see the final collection of memories they’ve created for us.",
    ],
  },
  {
    name: "Simran Jobanputra",
    quote:
      "Highly recommend Fourfold for their artistry, attention to detail, and remembering what matters most!",
    review: [
      "Fourfold did an amazing job at our wedding in Sarasota, FL! We really enjoyed how creative they were and also how efficient they were so we could go and enjoy our event with our loved ones. My husband is camera shy and they did a great job telling us exactly what to do to make being in front of the camera seamless. We were hit with rain during one of our events and they were able to quickly pivot plans to a new location. To top it off, Gaurav, Priyanka and the rest of the team were so fun to hang out with! Highly recommend Fourfold for their artistry, attention to detail, and remembering what matters most!",
    ],
  },
];
