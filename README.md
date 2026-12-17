# VoltLab

Arabic electronics workbench with editable circuits, AVR simulation and a USB-assisted robot workshop.

Serve the dist directory as a static site on HTTPS. For local development use `python -m http.server 8080 --directory dist` and open http://localhost:8080/ in a current Chromium browser. The routes #academy and #nabd open the workshops and robot build guide. User projects are stored in the browser. Export JSON for transfers between origins.

## Validation

Use Node.js 24 or later. Run `node gallery-test.mjs` for the circuit and serial smoke tests and `node checks.mjs` for fault injection. If you edit example sketches run `node prebuild.mjs` before testing. The browser compiler is bundled. The optional train.py script uses scikit-learn to regenerate the local classifier. The board sketch is in NabdUSB/NabdUSB.ino.

## Limits

This project uses approximate low-voltage models for education. Review the manufacturer's datasheet, module jumpers, current limits and protective circuitry before physical testing. The USB demo is tethered and requires an Uno R3, desktop Web Serial and explicit confirmation per command. Isolate motor power physically before wiring. Use the robot workshop for the full setup. Voice recognition can depend on an external browser service. Home Assistant and LM Studio are optional and require a trusted user-configured server with matching origin permissions.

The component clips are locally generated silent WebM animations with Arabic captions and a fallback slideshow. The 24 sourced lessons are original adaptations. Website references and selected related videos appear in the app. Some items share models and differ by rating.

## Credits

See dist for the licenses for Wokwi Elements, avr8js, Vazirmatn and Lucide, and dist/gcc/LICENSES for Silinx AVR GCC and toolchain sources and license notices. The encoder in dist/webm.js is webm-writer 1.0.0 by Nicholas Sherlock (WTFPL). The source for the workbench and compiler integration is provided in this branch.
