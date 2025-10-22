# Artery Inflammation Visualizer

This educational micro-experience models how arterial inflammation and plaque growth respond to changing levels of weekly exercise. Drag the slider to explore scenarios ranging from highly active to sedentary lifestyles and watch the artery respond in real time.

## Getting started

1. Open `index.html` in any modern browser (Chrome, Edge, Firefox, Safari).
2. Adjust the **Weekly exercise** slider between 0 and 300 minutes.
3. Watch the translucent artery narrow, plaque swell along the wall, and blood-cell flow slow as exercise drops.

## Design highlights

- **Data-driven animation** – The lumen width, color palette, and blood-cell speed all derive from the same inflammation model, keeping the scene cohesive and explanatory.
- **Curved, textured artery** – Layered gradients, noise filters, and glow effects mimic the warm lighting and fibrous wall texture seen in cinematic medical renders.
- **Responsive SVG** – The lengthwise artery is drawn entirely with scalable vector graphics and JavaScript, so it remains sharp on all displays.
- **Narrated storytelling** – Metrics, captions, and adaptive copy explain what the user is seeing at each activity level, reinforcing the educational message.

## Customising the model

Tweak the parameters in `script.js` to fine-tune the experience:

- `targetExercise` – Minutes per week that represent guideline-level activity.
- `lumenReduction` – How aggressively the lumen radius narrows as inflammation rises.
- `flowConfig` – Fine-tune blood-cell counts, speeds, and channel jitter to match the feel you want.

These values are grouped at the top of the script for quick adjustments.
