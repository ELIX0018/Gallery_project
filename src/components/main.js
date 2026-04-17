import '../css/common.scss';

// 获取图片相关的数据
var imageData = require('../data/imageData.json');

// 利用自执行函数，将图片名信息转成图片URL路径信息
imageData = (function getImageURL(imageDataArr) {
	for (var i in imageDataArr) {
		var singleImageData = imageDataArr[i];

		singleImageData.imageURL = require('../images/' + singleImageData.fileName);

		imageDataArr[i] = singleImageData;
	}
	return imageDataArr;
})(imageData);

/*
 * 获取区间内的一个随机数
 */
function getRangeRandom(low, high) {
	return Math.floor(Math.random() * (high - low) + low);
}

/*
 * 获取0-30°之间的一个正负值
 */
function get30DegRandom() {
	return ((Math.random() > 0.5 ? '' : '-') + Math.ceil(Math.random() * 30));
}

var ImgFigure = React.createClass({
	/*
	 * imgFigure的点击处理函数
	 */
	handleClick: function(e) {
		if(this.props.arrange.isCenter) {
			this.props.inverse();
		} else {
			this.props.center();
		}

		e.stopPropagation();
		e.preventDefault();
	},

	render: function() {

		var styleObj = {};

		// 如果props属性中指定了这张图片的位置，则使用
		if (this.props.arrange.pos) {
			styleObj = this.props.arrange.pos;
		};

		// 如果图片的旋转角度有值并且不为0，添加旋转角度
		if (this.props.arrange.rotate) {
			(['MozTransform', 'msTransform', 'WebkitTransform', 'transform']).forEach(function(value) {
				styleObj[value] = 'rotate(' + this.props.arrange.rotate + 'deg)';
			}.bind(this));
		}

		if (this.props.arrange.isCenter) {
			styleObj.zIndex = 11;
		}

		var imgFigureClassName = "img-figure";
		imgFigureClassName += this.props.arrange.isInverse ? ' is-inverse' : '';

		return (
			<figure className={imgFigureClassName} style={styleObj} onClick={this.handleClick}>
				<img src={this.props.data.imageURL} alt={this.props.data.title}/>
				<figcaption>
					<h2 className="img-title">{this.props.data.title}</h2>
					<div className="img-back" onClick={this.handleClick}>
						<p>
							{this.props.data.desc}
						</p>
					</div>
				</figcaption>
			</figure>
		)
	}
});

// 控制组件
var ControllerUnits = React.createClass({
	handleClick: function(e) {
		// 如果点击的是当前正在选中态的按钮，则翻转图片，否则将对应的图片居中
		if (this.props.arrange.isCenter) {
			this.props.inverse();
		} else {
			this.props.center();
		}

		e.stopPropagation();
		e.preventDefault();
	},
	render: function() {
		var controllerUnitClassName = 'controller-unit';

		// 如果对应的是居中的图片，显示控制按钮的居中态
		if (this.props.arrange.isCenter) {
			controllerUnitClassName += ' is-center';

			// 如果同时对应的翻转图片，显示控制按钮的翻转态
			if (this.props.arrange.isInverse) {
				controllerUnitClassName += ' is-inverse'
			}
		}

		return (
			<span className={controllerUnitClassName} onClick={this.handleClick}></span>
		);
	}
});

var GalleryByReactApp = React.createClass({
	Constant: {
		centerPos: {
			left: 0,
			right: 0
		},
		hPosRange: {	// 水平方向的取值范围
			leftSecX: [0, 0],
			rightSecX: [0, 0],
			y: [0, 0]
		},
		vPosRange: {	// 垂直方向的取值范围
			x: [0, 0],
			topY: [0, 0]
		}
	},

	maxUserImages: 5,

	/*
	 * 处理图片上传
	 */
	handleImageUpload: function(e) {
		var file = e.target.files[0];
		if (!file || !file.type.match('image.*')) {
			return;
		}

		var reader = new FileReader();
		reader.onload = function(e) {
			var userImages = this.state.userImages.slice();
			var replacedIndices = this.state.replacedIndices.slice();

			// 找到第一个未被替换的图片索引
			var originalIndex = -1;
			for (var i = 0; i < imageData.length; i++) {
				if (replacedIndices.indexOf(i) === -1) {
					originalIndex = i;
					break;
				}
			}

			// 如果还有可用的位置（用户图片数小于5，且有未被替换的原始图片）
			if (userImages.length < this.maxUserImages && originalIndex !== -1) {
				var userImage = {
					imageURL: e.target.result,
					title: '用户上传',
					desc: '用户自定义上传的图片',
					originalIndex: originalIndex,
					isUserImage: true
				};

				userImages.push(userImage);
				replacedIndices.push(originalIndex);

				this.setState({
					userImages: userImages,
					replacedIndices: replacedIndices
				});
			}
		}.bind(this);
		reader.readAsDataURL(file);

		// 重置input，以便可以再次选择同一文件
		e.target.value = '';
	},

	/*
	 * 点击用户图片按钮
	 */
	handleUserImageClick: function(userIndex) {
		var userImages = this.state.userImages;
		if (userIndex < userImages.length) {
			var userImage = userImages[userIndex];
			var originalIndex = userImage.originalIndex;
			// 找到用户图片在合并数组中的索引
			var displayIndex = this.getDisplayIndexByOriginalIndex(originalIndex);
			if (displayIndex !== -1) {
				this.rearrange(displayIndex);
			}
		}
	},

	/*
	 * 根据原始索引获取显示索引
	 */
	getDisplayIndexByOriginalIndex: function(originalIndex) {
		var displayData = this.getDisplayData();
		for (var i = 0; i < displayData.length; i++) {
			if (displayData[i].originalIndex === originalIndex) {
				return i;
			}
		}
		return -1;
	},

	/*
	 * 获取合并后用于显示的数据
	 */
	getDisplayData: function() {
		var displayData = [];
		var replacedIndices = this.state.replacedIndices || [];
		var userImages = this.state.userImages || [];

		// 首先添加所有原始图片，标记是否被替换
		for (var i = 0; i < imageData.length; i++) {
			var isReplaced = replacedIndices.indexOf(i) !== -1;
			var imageItem;

			if (isReplaced) {
				// 找到对应的用户图片
				for (var j = 0; j < userImages.length; j++) {
					if (userImages[j].originalIndex === i) {
						imageItem = Object.assign({}, userImages[j]);
						imageItem.originalIndex = i;
						imageItem.isReplaced = true;
						imageItem.isUserImage = true;
						break;
					}
				}
			} else {
				// 使用原始图片
				imageItem = Object.assign({}, imageData[i]);
				imageItem.originalIndex = i;
				imageItem.isReplaced = false;
				imageItem.isUserImage = false;
			}

			displayData.push(imageItem);
		}

		return displayData;
	},

	/*
	 * 翻转图片
	 * @param index输入当前被执行inverse操作的图片对应的图片信息数组的index值
	 * @return {Function} 这是一个闭包函数，其内return一个真正待被执行的函数
	 */
	inverse: function(index) {
		return function() {
			var imgsArrangeArr = this.state.imgsArrangeArr;

			imgsArrangeArr[index].isInverse = !imgsArrangeArr[index].isInverse;

			this.setState({
				imgsArrangeArr: imgsArrangeArr
			});
		}.bind(this);
	},

	/*
 	 * 重新布局所有图片
 	 * @param centerIndex 指定居中排布哪个图片
 	 */
 	rearrange: function(centerIndex) {
 		var imgsArrangeArr = this.state.imgsArrangeArr,
 			Constant = this.Constant,
 			centerPos = Constant.centerPos,
 			hPosRange = Constant.hPosRange,
 			vPosRange = Constant.vPosRange,
 			hPosRangeLeftSecX = hPosRange.leftSecX,
 			hPosRangeRightSecX = hPosRange.rightSecX,
 			hPosRangeY = hPosRange.y,
 			vPosRangeTopY = vPosRange.topY,
 			vPosRangeX = vPosRange.x,

 			imgsArrangeTopArr = [],
 			// 上侧区域去一个或者不取
 			topImgNum = Math.floor(Math.random() * 2),
 			topImgSpliceIndex = 0,

 			imgsArrangeCenterArr = imgsArrangeArr.splice(centerIndex, 1);

 		imgsArrangeCenterArr[0] = {
 			// 首先居中centerIndex的图片
 			pos: centerPos,

 			//居中的centerIndex的图片不需要旋转
 			rotate: 0,

 			isCenter: true
 		};

 		// 取出要布局上侧的图片的状态信息
 		topImgSpliceIndex = Math.floor(Math.random() * (imgsArrangeArr.length - topImgNum));
 		imgsArrangeTopArr = imgsArrangeArr.splice(topImgSpliceIndex, topImgNum);

 		// 布局位于上侧的图片
 		imgsArrangeTopArr.forEach(function(value, index) {
 			imgsArrangeTopArr[index] = {
 				pos: {
	 				top: getRangeRandom(vPosRangeTopY[0], vPosRangeTopY[1]),
	 				left: getRangeRandom(vPosRangeX[0], vPosRangeX[1])
	 			},
	 			rotate: get30DegRandom(),
	 			isCenter: false
 			};
 		});

 		// 布局左右两侧的图片
 		for(var i = 0, j = imgsArrangeArr.length, k = j / 2; i < j; i++){
 			var hPosRangeLORX = null;

 			//前半部分布局左边，又半部分布局右边
 			if (i < k) {
 				hPosRangeLORX = hPosRangeLeftSecX;
 			} else {
 				hPosRangeLORX = hPosRangeRightSecX;
 			}

 			imgsArrangeArr[i] = {
 				pos: {
	 				top: getRangeRandom(hPosRangeY[0], hPosRangeY[1]),
	 				left: getRangeRandom(hPosRangeLORX[0], hPosRangeLORX[1])
	 			},
	 			rotate: get30DegRandom(),
	 			isCenter: false
 			};
 		}

 		if (imgsArrangeTopArr && imgsArrangeTopArr[0]) {
 			imgsArrangeArr.splice(topImgSpliceIndex, 0, imgsArrangeTopArr[0]);
 		}

 		imgsArrangeArr.splice(centerIndex, 0, imgsArrangeCenterArr[0]);

 		this.setState({
 			imgsArrangeArr: imgsArrangeArr
 		});
 	},

 	/*
 	 * 利用rearrange函数，居中对应index的图片
 	 * @param index，需要被居中的图片对应的图片信息数组的index值
 	 * @return {Function}
 	 */
	center: function(index) {
		return function() {
			this.rearrange(index);
		}.bind(this);
	},

 	getInitialState: function() {
 		return {
 			imgsArrangeArr: [
 				/*{
 					pos: {
 						left: '0',
 						top: '0'
 					},
 					// 旋转角度
 					rotate: 0,
 					// 图片正反面，默认正面false
 					isInverse: false,
 					// 图片是否居中
 					isCenter: false
 				}*/
 			],
			userImages: [],
			replacedIndices: []
 		};
 	},

	// 组件加载以后，为每张图片计算其位置范围
	componentDidMount: function(){
		// 首先拿到舞台的大小
		var stageDOM = ReactDOM.findDOMNode(this.refs.stage),
			stageW = stageDOM.scrollWidth,
			stageH = stageDOM.scrollHeight,
			halfStageW = Math.ceil(stageW / 2),
			halfStageH = Math.ceil(stageH / 2);

		// 拿到一个imageFigure的大小
		var imgFigureDOM = ReactDOM.findDOMNode(this.refs.imgFigure0),
			imgW = imgFigureDOM.scrollWidth,
			imgH = imgFigureDOM.scrollHeight,
			halfImgW = Math.ceil(imgW / 2),
			halfImgH = Math.ceil(imgH / 2);

		// 计算中心图片的位置点
		this.Constant.centerPos = {
			left: halfStageW - halfImgW,
			top: halfStageH - halfImgH
		};

		// 计算左右侧区域图片排布位置的取值范围
		this.Constant.hPosRange.leftSecX[0] = -halfImgW;
		this.Constant.hPosRange.leftSecX[1] = halfStageW - halfImgW * 3;
		this.Constant.hPosRange.rightSecX[0] = halfStageW + halfImgW;
		this.Constant.hPosRange.rightSecX[1] = stageW - halfImgW;
		this.Constant.hPosRange.y[0] = -halfImgH;
		this.Constant.hPosRange.y[1] = stageH - halfImgH;

		// 计算上侧区域图片排布位置的取值范围
		this.Constant.vPosRange.topY[0] = -halfImgH;
		this.Constant.vPosRange.topY[1] = halfStageH - halfImgH * 3;
		this.Constant.vPosRange.x[0] = halfStageW - imgW;
		this.Constant.vPosRange.x[1] = halfStageW;

		this.rearrange(0);
	},

	render: function(){

		var controllerUnits = [],
			imgFigures = [],
			userImages = this.state.userImages,
			replacedIndices = this.state.replacedIndices,
			displayData = this.getDisplayData();

		displayData.forEach(function(value, index){
			if (!this.state.imgsArrangeArr[index]) {
				this.state.imgsArrangeArr[index] = {
					pos: {
						left: 0,
						top: 0
					},
					rotate: 0,
					isInverse: false,
					isCenter: false
				}
			};

			imgFigures.push(<ImgFigure key={index} data={value} ref={'imgFigure' + index} arrange = {this.state.imgsArrangeArr[index]} inverse={this.inverse(index)} center={this.center(index)} />);

			// 只有未被替换的原始图片才显示控制按钮
			if (!value.isReplaced) {
				controllerUnits.push(<ControllerUnits key={index} arrange={this.state.imgsArrangeArr[index]} inverse={this.inverse(index)} center={this.center(index)} />);
			}
		}.bind(this));

		// 添加用户图片的控制按钮
		var userImageButtons = [];
		for (var i = 0; i < userImages.length; i++) {
			var userImage = userImages[i];
			var userIndex = this.getDisplayIndexByOriginalIndex(userImage.originalIndex);
			if (userIndex !== -1) {
				var userArrange = this.state.imgsArrangeArr[userIndex] || {};
				var isUserCenter = userArrange.isCenter;
				var isUserInverse = userArrange.isInverse;
				
				var userButtonClass = 'controller-unit user-controller-unit';
				if (isUserCenter) {
					userButtonClass += ' is-center';
					if (isUserInverse) {
						userButtonClass += ' is-inverse';
					}
				}

				userImageButtons.push(
					<span 
						key={'user-' + i} 
						className={userButtonClass}
						data-user-index={i}
						onClick={function(idx) {
							return function(e) {
								var arrange = this.state.imgsArrangeArr[idx];
								if (arrange && arrange.isCenter) {
									this.inverse(idx)();
								} else {
									this.center(idx)();
								}
								e.stopPropagation();
								e.preventDefault();
							}.bind(this);
						}.bind(this)(userIndex)}
					>
						<img src={userImage.imageURL} alt="用户图片" />
					</span>
				);
			}
		}

		// 添加上传按钮（如果用户图片数小于5）
		var uploadButton = null;
		if (userImages.length < this.maxUserImages) {
			uploadButton = (
				<span className="controller-unit upload-controller-unit">
					<input 
						type="file" 
						accept="image/*" 
						onChange={this.handleImageUpload}
						id="image-upload-input"
						style={{display: 'none'}}
					/>
					<label htmlFor="image-upload-input" className="upload-label">+</label>
				</span>
			);
		}

		return (
			<section className="stage" ref="stage">
				<section className="img-sec">
					{imgFigures}
				</section>
				<nav className="controller-nav">
					{controllerUnits}
					{userImageButtons}
					{uploadButton}
				</nav>
			</section>
		);
	}
});

ReactDOM.render(
	<GalleryByReactApp />,
	document.getElementById('content')
);

module.exports = GalleryByReactApp;