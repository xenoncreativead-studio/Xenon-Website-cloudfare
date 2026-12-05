/*
 * Xenon site content. Edit this file to update the page.
 *
 * CONTACT: replace the placeholder values once you have them.
 *
 * AD TYPES ("What we make" gallery): one card per type of video or image.
 *   - image:     path to your reel image, e.g. "talking-head.jpg".
 *                Use a 9:16 image for reels and product videos, 1:1 or 4:5 for statics.
 *                Leave "" to show the styled placeholder screen.
 *   - group:     "reel" | "product" | "image" | "static"  (drives the filter buttons)
 *   - labels:    optional names for the four steps shown in the pop-up (images use their own)
 *   - isConcept: true shows the CONCEPT label. Set false ONLY for real client work.
 *
 * HOOKS: the "Hook lab" examples, three per category.
 */
window.XENON = {
  contact: {
    email: "xenon.creative.ad@gmail.com",         // e.g. "hello@yourdomain.com"
    whatsapp: "+91 79001 73200",
    whatsappLabel: "Message us",       // shown instead of the number; set to "" to show the number
    instagram: "@xenoncreate",             // e.g. "@xenon.ads"
    turnaround: "[__ days]",            // e.g. "5 days"
    revisions: "3"                   // e.g. "2"
  },

  adTypes: [
    {
      name: "Talking-head review",
      group: "reel",
      format: "9:16",
      length: "15–30s",
      tone: "rose",
      image: "01-talking-head.webp",
      isConcept: true,
      hook: "I've tried three serums this year. This is the one I kept.",
      bestFor: "Beauty, wellness and personal care",
      beats: [
        "A creator looks straight into the camera with a confession.",
        "What didn't work before, in their own words.",
        "The product in hand, applied, with an honest reaction.",
        "\"Link's in my bio.\""
      ]
    },
    {
      name: "Problem → solution",
      group: "reel",
      format: "9:16",
      length: "20–30s",
      tone: "amber",
      image: "02-problem-solution.webp",
      isConcept: true,
      hook: "My blender couldn't handle frozen fruit. Then I tried this.",
      bestFor: "Home, kitchen and gadgets",
      beats: [
        "The frustration, shown in the first second.",
        "Why the usual fix falls short.",
        "The product solving it on camera, start to finish.",
        "\"Get yours before the weekend.\""
      ]
    },
    {
      name: "Before / after",
      group: "reel",
      format: "9:16",
      length: "15–25s",
      tone: "green",
      image: "03-before-after.webp",
      isConcept: true,
      hook: "Two years of coffee stains on this couch. Watch.",
      bestFor: "Cleaning, home services, skincare",
      beats: [
        "The worst \"before\" you can find, up close.",
        "Everything they tried that didn't work.",
        "The process, sped up, then the reveal.",
        "\"Book your clean today.\""
      ]
    },
    {
      name: "Unboxing & first look",
      group: "reel",
      format: "9:16",
      length: "20–40s",
      tone: "blue",
      image: "04-unboxing.webp",
      isConcept: true,
      hook: "I ordered this jacket online. Let's see if it actually fits.",
      bestFor: "Fashion, accessories, subscription boxes",
      beats: [
        "The box on the table and a question to answer.",
        "The doubt every online shopper has.",
        "Unboxing, try-on and the first honest reaction.",
        "\"Sizes are in the link.\""
      ]
    },
    {
      name: "Product demo",
      group: "product",
      format: "9:16 · 4:5",
      length: "15–30s",
      tone: "steel",
      image: "05-product-demo.webp",
      isConcept: true,
      hook: "Here's how it works, in twenty seconds.",
      bestFor: "Tools, tech accessories, appliances",
      beats: [
        "The result first, then a rewind.",
        "The one job the buyer needs done.",
        "Step by step, hands on the product, captions on.",
        "\"Shop now.\""
      ]
    },
    {
      name: "Routine / day in the life",
      group: "product",
      format: "9:16",
      length: "30–45s",
      tone: "teal",
      image: "06-routine.webp",
      isConcept: true,
      hook: "My 6 a.m. routine, one product at a time.",
      bestFor: "Food & drink, fitness, lifestyle",
      beats: [
        "A real moment from someone's day.",
        "The part of the routine that used to be a hassle.",
        "The product fitting in naturally, shot by shot.",
        "\"Try it for a week.\""
      ]
    },
    {
      name: "Studio packshot",
      group: "image",
      format: "1:1 · 4:5",
      length: "Image",
      tone: "steel",
      image: "07-packshot.webp",
      isConcept: true,
      hook: "",
      bestFor: "Store listings, Amazon, product pages",
      labels: ["Backdrop", "Light", "Detail", "Use"],
      beats: [
        "A clean backdrop, white or in your brand color.",
        "Soft studio light that shows real texture and shape.",
        "Every angle and close-up your listing needs.",
        "Product pages, marketplaces and catalog ads."
      ]
    },
    {
      name: "Lifestyle scene",
      group: "image",
      format: "4:5 · 9:16",
      length: "Image",
      tone: "amber",
      image: "08-lifestyle.webp",
      isConcept: true,
      hook: "",
      bestFor: "Social posts, ads and email",
      labels: ["Setting", "Moment", "Styling", "Use"],
      beats: [
        "Your product in a real place: a kitchen, a desk, a beach.",
        "A moment of use that shows what it's for.",
        "Props, light and color that fit your brand.",
        "Feed posts, ads, email headers and your website."
      ]
    },
    {
      name: "In-hand / on-model",
      group: "image",
      format: "4:5 · 1:1",
      length: "Image",
      tone: "rose",
      image: "09-in-hand.webp",
      isConcept: true,
      hook: "",
      bestFor: "Fashion, beauty, accessories",
      labels: ["Model", "Pose", "Fit", "Use"],
      beats: [
        "An AI model that fits your customer.",
        "Holding, wearing or using the product naturally.",
        "True to the product's real size, color and fit.",
        "Ads, product pages and social."
      ]
    },
    {
      name: "Static feed ad",
      group: "static",
      format: "1:1 · 4:5",
      length: "Image",
      tone: "blue",
      image: "10-static-ad.webp",
      isConcept: true,
      hook: "Your skin, minus the 10-step routine.",
      bestFor: "Retargeting and offer testing",
      beats: [
        "A headline that names the benefit.",
        "One line on the problem it removes.",
        "The product, big and clear, in a real setting.",
        "One button: Shop now."
      ]
    },
    {
      name: "Carousel",
      group: "static",
      format: "1:1 · 4:5",
      length: "3–6 slides",
      tone: "rose",
      image: "11-carousel.webp",
      headlineLight: true,   // white headline on the blue background
      isConcept: true,
      hook: "Why people switch to us, in 5 slides.",
      bestFor: "Explaining a product with more than one benefit",
      beats: [
        "Slide 1 makes them swipe.",
        "Slides 2–3 name the problems.",
        "Slides 4–5 show the product solving them.",
        "The last slide asks for the click."
      ]
    }
  ],

  hooks: {
    "Skincare": [
      ["Confession", "I've tried three serums this year. This is the one I kept."],
      ["Question", "Is a $30 serum actually better than a $10 one? Let's find out."],
      ["Surprise", "I only bought this for the packaging. I didn't expect this."]
    ],
    "Kitchen": [
      ["Test", "Can this blender really crush ice in ten seconds? Watch."],
      ["Confession", "I almost returned this. Then I made breakfast with it."],
      ["Surprise", "This is the only pan in my kitchen I don't have to scrub."]
    ],
    "Fashion": [
      ["Question", "Does online sizing ever actually fit? Let's see."],
      ["Confession", "I bought this jacket in two colors. Here's why."],
      ["Surprise", "I wore this for 14 hours straight and forgot it was on."]
    ],
    "Home services": [
      ["Before / after", "Two years of coffee stains on this couch. Watch."],
      ["Question", "How dirty is your mattress, really? We checked."],
      ["Surprise", "This took two hours. It looked like this for two years."]
    ],
    "Local café": [
      ["Discovery", "I finally found a café where you can actually work."],
      ["Question", "Best cold brew in the neighborhood? Taste test."],
      ["Surprise", "Nobody asks you to leave here. And there's a plug at every table."]
    ],
    "App": [
      ["Confession", "I've deleted five budgeting apps. I kept this one."],
      ["Test", "Can an app plan my whole week in one minute? Let's try."],
      ["Surprise", "My screen time dropped, and this app is why."]
    ]
  }
};
