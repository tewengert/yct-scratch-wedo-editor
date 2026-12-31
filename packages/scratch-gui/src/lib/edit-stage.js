/**
 * Make the stage the target being edited. In this editor the code, the Pictures tab (backdrops) and the Sounds tab
 * all belong to the stage. Projects can also have code on a sprite, which this editor has no way to show, so any
 * sprite's scripts are moved onto the stage first. They keep working there: this editor offers no sprite-only blocks,
 * and a sprite's own variables become shared ones, as when scripts are dragged onto the stage in Scratch.
 * @param {VM} vm - the VM with the loaded project.
 * @returns {Promise} resolves once the stage is being edited.
 */
const editStage = async vm => {
    const stage = vm.runtime.getTargetForStage();
    const sprites = vm.runtime.targets.filter(target => target.isOriginal && !target.isStage);
    for (const sprite of sprites) {
        const scripts = sprite.blocks.getScripts();
        if (scripts.length > 0) {
            await vm.shareBlocksToTarget(Object.values(sprite.blocks._blocks), stage.id, sprite.id);
            scripts.forEach(topBlockId => sprite.blocks.deleteBlock(topBlockId));
        }
    }
    vm.setEditingTarget(stage.id);
};

export default editStage;
