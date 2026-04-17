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
	 * imgFigure的点击处理函数 - 用于正面点击
	 */
	handleFrontClick: function(e) {
		// 如果正在编辑，不处理点击
		if (this.props.isEditing) {
			e.stopPropagation();
			e.preventDefault();
			return;
		}

		if(this.props.arrange.isCenter) {
			this.props.inverse();
		} else {
			this.props.center();
		}

		e.stopPropagation();
		e.preventDefault();
	},

	/*
	 * 背面的点击处理函数
	 */
	handleBackClick: function(e) {
		// 如果正在编辑，不处理
		if (this.props.isEditing) {
			e.stopPropagation();
			e.preventDefault();
			return;
		}

		// 点击背面不做任何操作（不翻转回去）
		e.stopPropagation();
		e.preventDefault();
	},

	/*
	 * 点击返回按钮 - 翻转回正面
	 */
	handleFlipBack: function(e) {
		this.props.inverse();
		e.stopPropagation();
		e.preventDefault();
	},

	/*
	 * 双击处理函数 - 开始编辑
	 */
	handleDoubleClick: function(e) {
		// 只有当图片翻转后（显示背面）且不在编辑模式时才允许编辑
		if (this.props.arrange.isInverse && !this.props.isEditing) {
			this.props.startEditing();
		}
		e.stopPropagation();
		e.preventDefault();
	},

	/*
	 * 文字变化处理
	 */
	handleTextChange: function(e) {
		this.props.onTextChange(e.target.value);
	},

	/*
	 * 颜色变化处理
	 */
	handleColorChange: function(e) {
		this.props.onColorChange(e.target.value);
	},

	/*
	 * 点击颜色选择器 - 阻止事件冒泡但不阻止默认行为
	 */
	handleColorPickerClick: function(e) {
		// 只阻止事件冒泡，不阻止默认行为，让颜色选择器正常工作
		e.stopPropagation();
	},

	/*
	 * 点击外部区域结束编辑
	 */
	handleEditAreaClick: function(e) {
		e.stopPropagation();
		e.preventDefault();
	},

	/*
	 * 点击保存按钮
	 */
	handleSaveClick: function(e) {
		this.props.stopEditing();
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

		// 返回按钮
		var flipBackButton = (
			<button className="flip-back-button" onClick={this.handleFlipBack}>
				返回
			</button>
		);

		// 编辑模式下的内容
		var backContent;
		if (this.props.isEditing) {
			backContent = (
				<div className="img-back" onClick={this.handleEditAreaClick}>
					<div className="edit-container">
						{flipBackButton}
						<textarea 
							className="edit-textarea"
							value={this.props.imageText}
							onChange={this.handleTextChange}
							style={{color: this.props.textColor}}
							placeholder="输入纪念文字..."
						/>
						<div className="color-picker-container" onClick={this.handleColorPickerClick}>
							<label>字体颜色:</label>
							<input 
								type="color" 
								value={this.props.textColor}
								onChange={this.handleColorChange}
								className="color-picker"
							/>
						</div>
						<button className="save-button" onClick={this.handleSaveClick}>
							保存
						</button>
					</div>
				</div>
			);
		} else {
			backContent = (
				<div 
					className="img-back" 
					onClick={this.handleBackClick}
					onDoubleClick={this.handleDoubleClick}
				>
					{flipBackButton}
					<p style={{color: this.props.textColor}}>
						{this.props.imageText}
					</p>
					<span className="edit-hint">双击编辑</span>
				</div>
			);
		}

		return (
			<figure className={imgFigureClassName} style={styleObj}>
				<img src={this.props.data.imageURL} alt={this.props.data.title} onClick={this.handleFrontClick}/>
				<figcaption>
					<h2 className="img-title" onClick={this.handleFrontClick}>{this.props.data.title}</h2>
					{backContent}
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
	autoPlayInterval: 5000,	// 自动播放间隔5秒
	pauseDuration: 10000,		// 手动操作后暂停10秒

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
	 * 获取图片的背面文字
	 */
	getImageText: function(index) {
		var imageTexts = this.state.imageTexts;
		// 如果有自定义文字则返回，否则返回默认文字
		return imageTexts[index] !== undefined ? imageTexts[index] : '留下一些纪念....';
	},

	/*
	 * 设置图片的背面文字
	 */
	setImageText: function(index, text) {
		var imageTexts = Object.assign({}, this.state.imageTexts);
		imageTexts[index] = text;
		this.setState({
			imageTexts: imageTexts
		});
	},

	/*
	 * 获取图片的文字颜色
	 */
	getImageTextColor: function(index) {
		var imageTextColors = this.state.imageTextColors;
		// 如果有自定义颜色则返回，否则返回默认颜色（深灰色）
		return imageTextColors[index] !== undefined ? imageTextColors[index] : '#a7a0a2';
	},

	/*
	 * 设置图片的文字颜色
	 */
	setImageTextColor: function(index, color) {
		var imageTextColors = Object.assign({}, this.state.imageTextColors);
		imageTextColors[index] = color;
		this.setState({
			imageTextColors: imageTextColors
		});
	},

	/*
	 * 开始编辑图片文字
	 */
	startEditing: function(index) {
		// 暂停自动播放
		this.pauseAutoPlay();
		this.setState({
			editingIndex: index
		});
	},

	/*
	 * 结束编辑图片文字
	 */
	stopEditing: function() {
		this.setState({
			editingIndex: null
		});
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
 			imgsArrangeArr: imgsArrangeArr,
 			currentCenterIndex: centerIndex
 		});
 	},

	/*
	 * 开始自动播放
	 */
	startAutoPlay: function() {
		if (this.autoPlayTimer) {
			clearInterval(this.autoPlayTimer);
		}

		this.autoPlayTimer = setInterval(function() {
			var displayData = this.getDisplayData();
			var currentIndex = this.state.currentCenterIndex;
			var nextIndex = (currentIndex + 1) % displayData.length;
			
			this.rearrange(nextIndex);
		}.bind(this), this.autoPlayInterval);

		this.setState({
			isPlaying: true
		});
	},

	/*
	 * 停止自动播放
	 */
	stopAutoPlay: function() {
		if (this.autoPlayTimer) {
			clearInterval(this.autoPlayTimer);
			this.autoPlayTimer = null;
		}

		this.setState({
			isPlaying: false
		});
	},

	/*
	 * 切换播放/暂停状态
	 */
	togglePlay: function() {
		if (this.state.isPlaying) {
			this.stopAutoPlay();
		} else {
			this.startAutoPlay();
		}
	},

	/*
	 * 暂停自动播放一段时间（用于手动操作后）
	 */
	pauseAutoPlay: function() {
		if (this.autoPlayTimer) {
			clearInterval(this.autoPlayTimer);
			this.autoPlayTimer = null;
		}

		this.setState({
			isPlaying: false
		});

		// 设置暂停定时器
		if (this.pauseTimer) {
			clearTimeout(this.pauseTimer);
		}

		this.pauseTimer = setTimeout(function() {
			this.startAutoPlay();
		}.bind(this), this.pauseDuration);
	},

 	/*
 	 * 利用rearrange函数，居中对应index的图片
 	 * @param index，需要被居中的图片对应的图片信息数组的index值
 	 * @return {Function}
 	 */
	center: function(index) {
		return function() {
			// 手动选择图片时暂停自动播放
			this.pauseAutoPlay();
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
			replacedIndices: [],
			isPlaying: true,		// 是否正在自动播放
			currentCenterIndex: 0,	// 当前居中的图片索引
			imageTexts: {},			// 存储每张图片的自定义文字
			imageTextColors: {},	// 存储每张图片的文字颜色
			editingIndex: null		// 当前正在编辑的图片索引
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

		// 启动自动播放
		this.startAutoPlay();
	},

	// 组件卸载时清理定时器
	componentWillUnmount: function() {
		if (this.autoPlayTimer) {
			clearInterval(this.autoPlayTimer);
		}
		if (this.pauseTimer) {
			clearTimeout(this.pauseTimer);
		}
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

			var isEditing = this.state.editingIndex === index;

			imgFigures.push(
				<ImgFigure 
					key={index} 
					data={value} 
					ref={'imgFigure' + index} 
					arrange={this.state.imgsArrangeArr[index]} 
					inverse={this.inverse(index)} 
					center={this.center(index)}
					isEditing={isEditing}
					imageText={this.getImageText(index)}
					textColor={this.getImageTextColor(index)}
					startEditing={this.startEditing.bind(this, index)}
					stopEditing={this.stopEditing}
					onTextChange={this.setImageText.bind(this, index)}
					onColorChange={this.setImageTextColor.bind(this, index)}
				/>
			);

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

		// 创建暂停/播放按钮
		var playPauseButton = (
			<span 
				className={"controller-unit play-pause-button " + (this.state.isPlaying ? 'playing' : 'paused')}
				onClick={this.togglePlay}
			>
				{this.state.isPlaying ? '⏸' : '▶'}
			</span>
		);

		return (
			<section className="stage" ref="stage">
				<section className="img-sec">
					{imgFigures}
				</section>
				<nav className="controller-nav">
					{playPauseButton}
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