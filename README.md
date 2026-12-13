# Skyline GT-R R34

[Explore the car](https://banban1601.github.io/skyline-r34/) · [Making the R34](https://banban1601.github.io/skyline-r34/process.html?lang=en) · [廣東話製作紀錄](https://banban1601.github.io/skyline-r34/process.html?lang=zh) · [Design conversations](notes/conversations.md)

![Bayside Blue Skyline with four illuminated tail lamps above a wet studio floor](public/models/night/rear.webp)

**An independent product design and creative coding project by [BanBan1601](https://github.com/BanBan1601).** Available in Hong Kong Traditional Chinese and English.

I wanted someone who came for the shape of the R34 to leave knowing how it works. The first scroll moves from the four tail lights towards the driver's seat. Farther down the page, the same visitor can turn the engine over, explore its output, choose a paint finish and save a configuration.

## Try three things

1. **Reverse the scroll halfway around the car.** Watch the reflection along the shoulder as the camera changes direction. The [motion study](https://banban1601.github.io/skyline-r34/process.html?lang=en#motion) plots the same response function.
2. **[Move the rev slider](https://banban1601.github.io/skyline-r34/#performance).** Compare 4,400 and 6,800 rpm. Peak torque and peak power arrive at different speeds. The intervening curve is illustrative.
3. **[Choose a colour](https://banban1601.github.io/skyline-r34/#studio).** Compare five finishes in the studio and on the road. Save one locally and open the enquiry draft. Visitors choose their own recipient. The site does not send a message or take orders.

## A detail that changed the film

I noticed that the cockpit in the original film looked like a different car from the one in the gallery. The white instruments and bright gear knob were especially distracting. The new sequence uses the gallery images as textures, with independently animated gauges and a moving focus plane.

| Early film | Revised film |
| --- | --- |
| ![Early white instrument faces](public/process/before-dial.webp) | ![Red needles and revised black instruments](public/process/after-dial.webp) |
| ![Blue knob on the first shifter](public/process/before-lever.webp) | ![Black leather with red stitching](public/process/after-lever.webp) |

[Compare matching frames](https://banban1601.github.io/skyline-r34/process.html?lang=en#cabin) · [Watch the 10-second cut](https://banban1601.github.io/skyline-r34/#cabin) · [Watch Afterglow](https://banban1601.github.io/skyline-r34/#film)

## My role and workflow

I set the creative direction, named reference experiences, reviewed successive builds and identified problems in the scroll response, reflections, typography and continuity between the gallery and films. I worked with ChatGPT on the implementation, image generation, rendering, debugging and verification. The [project journal](notes/conversations.md) pairs the feedback with specific code and visual evidence. The [photography notes](notes/photography.md) preserve the campaign image prompts.

## Technical map

| Area | Implementation |
| --- | --- |
| Camera | [Damped scroll response](src/camera/motion.js), [camera path](src/camera/path.js) and [27-second studio tour](src/camera/tour.js) |
| Rendering | [Three.js and WebGL](src/camera/webgl.js), [body shader](src/camera/body.frag), [floor reflections](src/camera/floor.frag), [streamed fallback frames](src/camera/samples.js) |
| Typography | [Line measurement, reveal timing and reduced motion](src/type-motion.js) |
| Engine | [Canvas piston animation and power model](src/rb26.js) |
| Configuration | [Paint masks, saved finish and local enquiry drafts](src/purchase.js) |
| Film | [Chapter player](src/journal.js) and [offline cockpit renderer](tools/cabin/README.md) |

## Run locally

Use Node.js 22.12 or newer and npm. The included films and WebGL assets work without a separate rendering step.

```sh
npm ci
npm run dev
```

To build the two pages and verify the result, run the following from the project root.

```sh
npm run build
npm test
npm run test:film
npm run preview
```

The film checks use ffprobe. The other tests cover camera continuity, simulated refresh rates from 30 to 144 Hz, torque and power peaks, subdirectory paths and all 321 fallback views. These are numerical and asset checks. Actual frame rate depends on the device.

## GitHub Pages

The production build lives in [docs](docs) on the main branch. Its contents also form the root of the `gh-pages` deployment branch. After editing the source, rebuild, commit the refreshed output and publish the contents of `docs` to that branch. Media URLs are relative to the project, including dynamically loaded film chapters, the vehicle and the fallback frame packs.

The 32-second web edition of Afterglow keeps all 768 frames at 1920 × 816 and 24 fps. A two-pass H.264 encode reduced the file from 18.48 MB to 9.44 MB. The AAC audio was copied unchanged.

## Sources and scope

This is an independent, non-commercial portfolio study. There is no affiliation with Nissan or NISMO. The V·spec II specifications reference [Nissan Heritage Collection No. 280](https://www.nissan-global.com/EN/HERITAGE_COLLECTION/280_skyline_gt-r_v-spec_ii.html). The exterior uses Ddiaz Design’s adapted NISMO Z-tune model. The gallery includes AI illustrations and the instruments show simulated readings.

The model and adapted footage are shared under [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). See the [vehicle, lighting and film credits](public/models/CREDITS.txt), [software notices](public/THIRD-PARTY.txt), [Barlow](public/fonts/Barlow-LICENSE.txt) and [DM Sans](public/fonts/DM-Sans-LICENSE.txt) licenses.
