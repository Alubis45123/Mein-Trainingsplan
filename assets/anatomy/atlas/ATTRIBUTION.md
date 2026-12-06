# Anatomical model

The packed mesh and training-view WebP renders are adapted material licensed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). The original Fit Mit With mobile atlas and map are available at [revision 4120ee6](https://github.com/slfresh/fitmitwith-anatomy-atlas/tree/4120ee68b6604b8f2f69105d6de6166fad4734c4). See the accompanying upstream attribution and license files.

- Z-Anatomy - The libre 3D atlas of anatomy - CC-BY-SA 4.0. [Source](https://github.com/Z-Anatomy/Models-of-human-anatomy)
- BodyParts3D - The Database Center for Life Science - CC-BY-SA 2.1 Japan. [License](https://creativecommons.org/licenses/by-sa/2.1/jp/)
- BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International. [Source](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html)

ÜBERMENSCH quantizes vertex positions and normals, assigns exposure flags based on the original weekly plan, uses corresponding named left/right structures and renders local front and rear fallback illustrations with new materials and lights. See the upstream notices for upstream adaptations.

The anatomical material shown in the project screenshots and motion recordings is covered by the same license. For a local rebuild, obtain `models/full-body-male-mobile.glb` from the pinned upstream revision and place it in `.work/anatomy-source/` before running `python tools/pack-anatomy.py`.
