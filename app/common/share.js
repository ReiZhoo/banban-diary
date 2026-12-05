// 图片落盘：优先存相册，没有权限时退到系统分享。
export function saveOrShareImage(path) {
  return new Promise(function (resolve) {
    uni.saveImageToPhotosAlbum({
      filePath: path,
      success() {
        uni.showToast({ title: '已存到相册', icon: 'none' })
        resolve('album')
      },
      fail() {
        // eslint-disable-next-line
        if (typeof plus !== 'undefined' && plus.share) {
          plus.share.sendWithSystem({ pictures: [path] }, function () { resolve('share') }, function () { resolve('fail') })
        } else {
          resolve('fail')
        }
      }
    })
  })
}
