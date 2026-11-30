/*
   Licensed to the Apache Software Foundation (ASF) under one or more
   contributor license agreements.  See the NOTICE file distributed with
   this work for additional information regarding copyright ownership.
   The ASF licenses this file to You under the Apache License, Version 2.0
   (the "License"); you may not use this file except in compliance with
   the License.  You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.
*/
var showControllersOnly = false;
var seriesFilter = "";
var filtersOnlySampleSeries = true;

/*
 * Add header in statistics table to group metrics by category
 * format
 *
 */
function summaryTableHeader(header) {
    var newRow = header.insertRow(-1);
    newRow.className = "tablesorter-no-sort";
    var cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Requests";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 3;
    cell.innerHTML = "Executions";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 7;
    cell.innerHTML = "Response Times (ms)";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Throughput";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 2;
    cell.innerHTML = "Network (KB/sec)";
    newRow.appendChild(cell);
}

/*
 * Populates the table identified by id parameter with the specified data and
 * format
 *
 */
function createTable(table, info, formatter, defaultSorts, seriesIndex, headerCreator) {
    var tableRef = table[0];

    // Create header and populate it with data.titles array
    var header = tableRef.createTHead();

    // Call callback is available
    if(headerCreator) {
        headerCreator(header);
    }

    var newRow = header.insertRow(-1);
    for (var index = 0; index < info.titles.length; index++) {
        var cell = document.createElement('th');
        cell.innerHTML = info.titles[index];
        newRow.appendChild(cell);
    }

    var tBody;

    // Create overall body if defined
    if(info.overall){
        tBody = document.createElement('tbody');
        tBody.className = "tablesorter-no-sort";
        tableRef.appendChild(tBody);
        var newRow = tBody.insertRow(-1);
        var data = info.overall.data;
        for(var index=0;index < data.length; index++){
            var cell = newRow.insertCell(-1);
            cell.innerHTML = formatter ? formatter(index, data[index]): data[index];
        }
    }

    // Create regular body
    tBody = document.createElement('tbody');
    tableRef.appendChild(tBody);

    var regexp;
    if(seriesFilter) {
        regexp = new RegExp(seriesFilter, 'i');
    }
    // Populate body with data.items array
    for(var index=0; index < info.items.length; index++){
        var item = info.items[index];
        if((!regexp || filtersOnlySampleSeries && !info.supportsControllersDiscrimination || regexp.test(item.data[seriesIndex]))
                &&
                (!showControllersOnly || !info.supportsControllersDiscrimination || item.isController)){
            if(item.data.length > 0) {
                var newRow = tBody.insertRow(-1);
                for(var col=0; col < item.data.length; col++){
                    var cell = newRow.insertCell(-1);
                    cell.innerHTML = formatter ? formatter(col, item.data[col]) : item.data[col];
                }
            }
        }
    }

    // Add support of columns sort
    table.tablesorter({sortList : defaultSorts});
}

$(document).ready(function() {

    // Customize table sorter default options
    $.extend( $.tablesorter.defaults, {
        theme: 'blue',
        cssInfoBlock: "tablesorter-no-sort",
        widthFixed: true,
        widgets: ['zebra']
    });

    var data = {"OkPercent": 97.33637747336377, "KoPercent": 2.6636225266362255};
    var dataset = [
        {
            "label" : "FAIL",
            "data" : data.KoPercent,
            "color" : "#FF6347"
        },
        {
            "label" : "PASS",
            "data" : data.OkPercent,
            "color" : "#9ACD32"
        }];
    $.plot($("#flot-requests-summary"), dataset, {
        series : {
            pie : {
                show : true,
                radius : 1,
                label : {
                    show : true,
                    radius : 3 / 4,
                    formatter : function(label, series) {
                        return '<div style="font-size:8pt;text-align:center;padding:2px;color:white;">'
                            + label
                            + '<br/>'
                            + Math.round10(series.percent, -2)
                            + '%</div>';
                    },
                    background : {
                        opacity : 0.5,
                        color : '#000'
                    }
                }
            }
        },
        legend : {
            show : true
        }
    });

    // Creates APDEX table
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.7455911169170477, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.0, 500, 1500, "see books"], "isController": true}, {"data": [0.4, 500, 1500, "deleteBook"], "isController": true}, {"data": [0.4, 500, 1500, "https://demoqa.com/BookStore/v1/Book"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/9a568139-39b6-4382-a480-07f07c624cbb"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-0"], "isController": false}, {"data": [0.9705882352941176, 500, 1500, "https://demoqa.com/books?book=9781449337711-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/af50f327-bd5d-426f-a48a-103ba3d983c4"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/9eb0cbab-5c9a-4772-85a4-ec6194d1224d"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/035018bf-8b67-4cf3-a32e-ad44e46e9205"], "isController": false}, {"data": [0.7333333333333333, 500, 1500, "goToProfile"], "isController": true}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/bcdc3021-c838-4990-aefd-82d6ffceae0c"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/41429ed4-7e73-432a-81e2-7d732ee614b9"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/603af21d-933b-4b51-b6ee-ac2462ae1ec4"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-1"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/-3"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/-2"], "isController": false}, {"data": [0.9285714285714286, 500, 1500, "https://demoqa.com/Account/v1/User/-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-0"], "isController": false}, {"data": [0.9736842105263158, 500, 1500, "https://demoqa.com/books?book=9781491950296-1"], "isController": false}, {"data": [0.9473684210526315, 500, 1500, "https://demoqa.com/books?book=9781491950296-2"], "isController": false}, {"data": [0.9210526315789473, 500, 1500, "https://demoqa.com/books?book=9781491950296-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/17aaeb10-e088-4142-8eae-c74bbe96b4be"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-0"], "isController": false}, {"data": [0.7058823529411765, 500, 1500, "https://demoqa.com/books?book=9781449325862-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-2"], "isController": false}, {"data": [0.7058823529411765, 500, 1500, "https://demoqa.com/books?book=9781449325862-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-3"], "isController": false}, {"data": [0.5357142857142857, 500, 1500, "deleteBooks"], "isController": true}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/e7083e40-67df-4854-a1df-f7888baaa855"], "isController": false}, {"data": [0.7894736842105263, 500, 1500, "https://demoqa.com/books?book=9781491950296"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/d3733542-73c0-4ff6-b908-2d8be1d9443d"], "isController": false}, {"data": [0.8409090909090909, 500, 1500, "https://demoqa.com/Account/v1/Login"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-0"], "isController": false}, {"data": [0.9705882352941176, 500, 1500, "https://demoqa.com/books?book=9781449325862-1"], "isController": false}, {"data": [0.045454545454545456, 500, 1500, "login"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=035018bf-8b67-4cf3-a32e-ad44e46e9205"], "isController": false}, {"data": [0.5882352941176471, 500, 1500, "https://demoqa.com/books?book=9781449325862"], "isController": false}, {"data": [0.8529411764705882, 500, 1500, "https://demoqa.com/books?book=9781449337711"], "isController": false}, {"data": [0.23076923076923078, 500, 1500, "https://demoqa.com/Account/v1/User/"], "isController": false}, {"data": [0.34782608695652173, 500, 1500, "register"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=df9284b6-3849-4509-b5d6-ba84b25c1865"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244"], "isController": false}, {"data": [0.8235294117647058, 500, 1500, "https://demoqa.com/books?book=9781449331818"], "isController": false}, {"data": [0.6538461538461539, 500, 1500, "https://demoqa.com/books?book=9781449365035"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=9a568139-39b6-4382-a480-07f07c624cbb"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-0"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=17aaeb10-e088-4142-8eae-c74bbe96b4be"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-3"], "isController": false}, {"data": [0.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId="], "isController": false}, {"data": [0.4090909090909091, 500, 1500, "https://demoqa.com/books"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/103d470a-34b3-4bf0-96ce-a35c3a9f9980"], "isController": false}, {"data": [0.34782608695652173, 500, 1500, "https://demoqa.com/Account/v1/User"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-2"], "isController": false}, {"data": [0.9333333333333333, 500, 1500, "https://demoqa.com/books?book=9781491904244-2"], "isController": false}, {"data": [0.9333333333333333, 500, 1500, "https://demoqa.com/books?book=9781491904244-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-0"], "isController": false}, {"data": [0.9666666666666667, 500, 1500, "https://demoqa.com/books?book=9781491904244-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574"], "isController": false}, {"data": [0.5769230769230769, 500, 1500, "deleteAccount"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=9eb0cbab-5c9a-4772-85a4-ec6194d1224d"], "isController": false}, {"data": [0.4090909090909091, 500, 1500, "https://demoqa.com/Account/v1/GenerateToken"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/books?book=9781593277574"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=e7083e40-67df-4854-a1df-f7888baaa855"], "isController": false}, {"data": [0.23333333333333334, 500, 1500, "addBook"], "isController": true}, {"data": [0.9090909090909091, 500, 1500, "https://demoqa.com/books-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=bcdc3021-c838-4990-aefd-82d6ffceae0c"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/books-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books-1"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/books-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035"], "isController": false}, {"data": [0.8857142857142857, 500, 1500, "https://demoqa.com/BookStore/v1/Books"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=05b7b962-7c34-49b0-b121-c0df12e542f7"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/05b7b962-7c34-49b0-b121-c0df12e542f7"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=d3733542-73c0-4ff6-b908-2d8be1d9443d"], "isController": false}, {"data": [0.9285714285714286, 500, 1500, "https://demoqa.com/books?book=9781593275846"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=603af21d-933b-4b51-b6ee-ac2462ae1ec4"], "isController": false}, {"data": [0.7333333333333333, 500, 1500, "https://demoqa.com/books?book=9781491904244"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/fa3a7891-b1e6-4086-a649-9bc19caed953"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=103d470a-34b3-4bf0-96ce-a35c3a9f9980"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/df9284b6-3849-4509-b5d6-ba84b25c1865"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/4558338d-48d3-40b0-89f9-4abf3fa95194"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-1"], "isController": false}, {"data": [0.9230769230769231, 500, 1500, "https://demoqa.com/books?book=9781449365035-2"], "isController": false}, {"data": [0.9615384615384616, 500, 1500, "https://demoqa.com/books?book=9781449365035-3"], "isController": false}]}, function(index, item){
        switch(index){
            case 0:
                item = item.toFixed(3);
                break;
            case 1:
            case 2:
                item = formatDuration(item);
                break;
        }
        return item;
    }, [[0, 0]], 3);

    // Create statistics table
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 1314, 35, 2.6636225266362255, 423.1331811263315, 134, 4413, 152.0, 1066.0, 1249.0, 1652.7999999999993, 5.157046590030495, 726.4274238719942, 3.7704379920583837], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["see books", 55, 0, 0.0, 2018.9818181818182, 1666, 2816, 1987.0, 2313.4, 2560.3999999999996, 2816.0, 0.25313309738260376, 304.60594637691753, 1.2446534622279395], "isController": true}, {"data": ["deleteBook", 15, 4, 26.666666666666668, 561.4, 140, 1425, 531.0, 1088.4, 1425.0, 1425.0, 0.0779496133699177, 0.016457721104078324, 0.05198670829176021], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book", 15, 4, 26.666666666666668, 561.4, 140, 1425, 531.0, 1088.4, 1425.0, 1425.0, 0.07804654696060731, 0.016478186965706347, 0.05205135592867586], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/9a568139-39b6-4382-a480-07f07c624cbb", 3, 0, 0.0, 362.6666666666667, 236, 473, 379.0, 473.0, 473.0, 473.0, 0.02194378003554892, 0.025936805113632208, 0.01407202040040084], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-1", 17, 0, 0.0, 143.47058823529412, 135, 189, 141.0, 155.39999999999998, 189.0, 189.0, 0.09014311545212074, 0.024120325814337, 0.05140974553128762], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-0", 17, 0, 0.0, 143.70588235294116, 136, 153, 143.0, 149.8, 153.0, 153.0, 0.09013929171725955, 0.06698828222347121, 0.045245699162765045], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-3", 17, 0, 0.0, 199.88235294117646, 136, 594, 143.0, 453.9999999999999, 594.0, 594.0, 0.09013929171725955, 0.024295355970667613, 0.05308007119678468], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-2", 17, 0, 0.0, 173.7058823529412, 138, 424, 142.0, 412.0, 424.0, 424.0, 0.09013785790031814, 0.024294969512195123, 0.05299120161717922], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/af50f327-bd5d-426f-a48a-103ba3d983c4", 1, 0, 0.0, 255.0, 255, 255, 255.0, 255.0, 255.0, 255.0, 3.9215686274509802, 1.252297794117647, 2.339920343137255], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/9eb0cbab-5c9a-4772-85a4-ec6194d1224d", 3, 0, 0.0, 495.33333333333337, 246, 773, 467.0, 773.0, 773.0, 773.0, 0.029331534332560937, 0.024452493302632994, 0.01880961023279461], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/035018bf-8b67-4cf3-a32e-ad44e46e9205", 3, 0, 0.0, 324.3333333333333, 239, 485, 249.0, 485.0, 485.0, 485.0, 0.045889803285709914, 0.029502721838957385, 0.029428031403922052], "isController": false}, {"data": ["goToProfile", 15, 4, 26.666666666666668, 233.73333333333338, 137, 378, 249.0, 315.6, 378.0, 378.0, 0.07791641127398527, 0.13221441038054374, 0.05035145171260272], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/bcdc3021-c838-4990-aefd-82d6ffceae0c", 3, 0, 0.0, 799.3333333333334, 378, 1559, 461.0, 1559.0, 1559.0, 1559.0, 0.06200781298443604, 0.028056920588660838, 0.03976412486306608], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/41429ed4-7e73-432a-81e2-7d732ee614b9", 1, 0, 0.0, 295.0, 295, 295, 295.0, 295.0, 295.0, 295.0, 3.389830508474576, 1.0824947033898307, 2.0226430084745766], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/603af21d-933b-4b51-b6ee-ac2462ae1ec4", 3, 0, 0.0, 504.6666666666667, 238, 1018, 258.0, 1018.0, 1018.0, 1018.0, 0.026185550813061353, 0.030950434571037036, 0.016792166374261352], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-0", 17, 0, 0.0, 144.0, 137, 150, 142.0, 150.0, 150.0, 150.0, 0.13958338465075415, 0.10373335519455461, 0.07006431612352308], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-1", 17, 0, 0.0, 190.41176470588235, 134, 430, 141.0, 423.6, 430.0, 430.0, 0.13958911533345378, 0.037350993751334306, 0.07960941733861035], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-3", 7, 0, 0.0, 872.1428571428571, 701, 1001, 975.0, 1001.0, 1001.0, 1001.0, 0.05090168702734148, 14.966786081115472, 0.029029868382780686], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-2", 7, 0, 0.0, 1139.2857142857144, 947, 1304, 1255.0, 1304.0, 1304.0, 1304.0, 0.0509105719439111, 45.80942212637095, 0.028985218206347817], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-1", 7, 0, 0.0, 319.2857142857143, 135, 548, 405.0, 548.0, 548.0, 548.0, 0.0511150380441926, 0.09044965716413769, 0.02830295563579805], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-0", 19, 0, 0.0, 174.84210526315786, 140, 440, 142.0, 420.0, 440.0, 440.0, 0.0826342044718152, 0.061410771096729856, 0.04147849716651662], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-1", 19, 0, 0.0, 220.42105263157896, 135, 566, 142.0, 423.0, 566.0, 566.0, 0.08263779852904718, 0.035177130315458924, 0.046398813277719546], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-2", 19, 0, 0.0, 287.57894736842104, 136, 1259, 142.0, 1245.0, 1259.0, 1259.0, 0.08263707969259007, 7.846980253543609, 0.04783402505643243], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-3", 19, 0, 0.0, 222.31578947368425, 135, 728, 142.0, 695.0, 728.0, 728.0, 0.08263672027905115, 2.5776064817633806, 0.047914516934003705], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/17aaeb10-e088-4142-8eae-c74bbe96b4be", 3, 0, 0.0, 341.0, 274, 473, 276.0, 473.0, 473.0, 473.0, 0.026776151374509106, 0.031648504440378436, 0.017170904364512674], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-0", 7, 0, 0.0, 184.42857142857144, 136, 422, 144.0, 422.0, 422.0, 422.0, 0.05121189286472013, 0.038058838349660166, 0.028756678122279365], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-2", 17, 0, 0.0, 755.0, 140, 1282, 981.0, 1266.8, 1282.0, 1282.0, 0.0967343617523714, 51.21176458768401, 0.05197916014658101], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-2", 17, 0, 0.0, 207.7058823529412, 138, 440, 142.0, 427.2, 440.0, 440.0, 0.13959140773829073, 0.03762424661696118, 0.08206447993989358], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-3", 17, 0, 0.0, 686.5882352941177, 136, 1112, 972.0, 1088.8, 1112.0, 1112.0, 0.09690861517588914, 16.772137918060917, 0.05216743065333508], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-3", 17, 0, 0.0, 176.11764705882354, 139, 434, 143.0, 412.4, 434.0, 434.0, 0.13958911533345378, 0.03762362874221996, 0.08219944975202405], "isController": false}, {"data": ["deleteBooks", 14, 3, 21.428571428571427, 441.0714285714286, 143, 1017, 488.5, 838.5, 1017.0, 1017.0, 0.0730639361629952, 0.014988911569152406, 0.04925801778845903], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/e7083e40-67df-4854-a1df-f7888baaa855", 3, 0, 0.0, 700.6666666666666, 271, 1003, 828.0, 1003.0, 1003.0, 1003.0, 0.056531242933594635, 0.025578915259666844, 0.03625213169895229], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296", 19, 0, 0.0, 507.0, 280, 1686, 289.0, 1680.0, 1686.0, 1686.0, 0.08258392047603111, 10.514419553210125, 0.18350897583985676], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/d3733542-73c0-4ff6-b908-2d8be1d9443d", 3, 0, 0.0, 631.0, 246, 1074, 573.0, 1074.0, 1074.0, 1074.0, 0.017880025032035042, 0.024649057946181125, 0.011466031677444349], "isController": false}, {"data": ["https://demoqa.com/Account/v1/Login", 22, 0, 0.0, 459.2727272727273, 154, 1468, 397.5, 769.3, 1368.0999999999985, 1468.0, 0.10325245224574084, 0.06342362545172948, 0.04668543495095508], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-0", 17, 0, 0.0, 190.82352941176472, 135, 424, 143.0, 419.2, 424.0, 424.0, 0.0969047483326683, 0.07201612644644587, 0.04864164125292139], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-1", 17, 0, 0.0, 281.94117647058823, 135, 541, 144.0, 470.5999999999999, 541.0, 541.0, 0.0967338113121657, 0.11134835196881757, 0.050389602537839986], "isController": false}, {"data": ["login", 22, 0, 0.0, 2526.772727272727, 1426, 5520, 2403.0, 3619.2, 5242.349999999996, 5520.0, 0.10248622259075854, 39.150314788470766, 0.20870285633760824], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818", 17, 0, 0.0, 164.76470588235296, 142, 432, 149.0, 211.19999999999982, 432.0, 432.0, 0.1380699446095869, 0.11177732820444097, 0.0490795506229391], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=035018bf-8b67-4cf3-a32e-ad44e46e9205", 1, 0, 0.0, 660.0, 660, 660, 660.0, 660.0, 660.0, 660.0, 1.5151515151515151, 0.27373342803030304, 1.044625946969697], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862", 17, 0, 0.0, 985.7058823529412, 280, 1425, 1169.0, 1417.8, 1425.0, 1425.0, 0.09665516280709335, 68.08119713282409, 0.20283259148126878], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711", 17, 0, 0.0, 378.2352941176471, 280, 738, 289.0, 606.7999999999998, 738.0, 738.0, 0.09006956549381964, 0.13959023480340993, 0.20256856380104163], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 13, 6, 46.15384615384615, 781.6923076923076, 137, 1678, 1107.0, 1583.1999999999998, 1678.0, 1678.0, 0.082265984913684, 53.00485408861945, 0.12482651962676555], "isController": false}, {"data": ["register", 23, 7, 30.434782608695652, 825.4347826086956, 193, 1461, 934.0, 1237.2, 1421.5999999999995, 1461.0, 0.099296291499374, 0.03113127617320727, 0.04479969401631913], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=df9284b6-3849-4509-b5d6-ba84b25c1865", 1, 0, 0.0, 245.0, 245, 245, 245.0, 245.0, 245.0, 245.0, 4.081632653061225, 0.7374043367346939, 2.814094387755102], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244", 15, 0, 0.0, 165.13333333333335, 141, 428, 145.0, 270.80000000000007, 428.0, 428.0, 0.08291828126986583, 0.06437503282181967, 0.02947485779514762], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818", 17, 0, 0.0, 388.11764705882354, 279, 590, 296.0, 582.0, 590.0, 590.0, 0.1394185426661746, 0.21607151094845614, 0.3135555700783204], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035", 13, 0, 0.0, 576.0769230769231, 285, 1126, 566.0, 1062.8, 1126.0, 1126.0, 0.07731100432941623, 7.225280178053191, 0.17235266492518675], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=9a568139-39b6-4382-a480-07f07c624cbb", 1, 0, 0.0, 582.0, 582, 582, 582.0, 582.0, 582.0, 582.0, 1.7182130584192439, 0.31041935137457044, 1.1846273625429553], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-0", 14, 0, 0.0, 141.07142857142856, 135, 150, 141.0, 149.0, 150.0, 150.0, 0.07433246789102861, 0.05524121881354763, 0.03731141454686397], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=17aaeb10-e088-4142-8eae-c74bbe96b4be", 1, 0, 0.0, 1017.0, 1017, 1017, 1017.0, 1017.0, 1017.0, 1017.0, 0.9832841691248771, 0.17764411258603738, 0.6779283431661751], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-1", 14, 0, 0.0, 139.5, 134, 146, 140.5, 145.0, 146.0, 146.0, 0.07433088926290304, 0.01988931997855023, 0.04239183528274939], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-2", 14, 0, 0.0, 141.50000000000003, 135, 147, 141.5, 146.5, 147.0, 147.0, 0.07433088926290304, 0.020034497496641837, 0.04369843294557386], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-3", 14, 0, 0.0, 182.21428571428572, 136, 423, 143.0, 419.0, 423.0, 423.0, 0.0743312839136483, 0.020034603867350512, 0.04377125410149406], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 3, 3, 100.0, 145.66666666666666, 143, 150, 144.0, 150.0, 150.0, 150.0, 0.024273808560563152, 0.007158877134072336, 0.015005196112144995], "isController": false}, {"data": ["https://demoqa.com/books", 55, 0, 0.0, 1287.9818181818177, 1074, 2203, 1143.0, 1649.2, 1983.7999999999997, 2203.0, 0.24657927299463805, 294.9945353269641, 0.4868977441358966], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/103d470a-34b3-4bf0-96ce-a35c3a9f9980", 3, 0, 0.0, 713.6666666666666, 272, 972, 897.0, 972.0, 972.0, 972.0, 0.021141947032375367, 0.024989065649269195, 0.013557824106048007], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 23, 7, 30.434782608695652, 825.4347826086956, 193, 1461, 934.0, 1237.2, 1421.5999999999995, 1461.0, 0.09982985520330567, 0.03129855854369944, 0.045040422953053924], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-3", 3, 0, 0.0, 232.66666666666666, 143, 400, 155.0, 400.0, 400.0, 400.0, 0.016716351377705958, 0.00450557908227231, 0.009843710821051458], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-2", 3, 0, 0.0, 147.66666666666666, 142, 155, 146.0, 155.0, 155.0, 155.0, 0.016716351377705958, 0.00450557908227231, 0.009827386259159167], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-2", 15, 0, 0.0, 348.13333333333327, 141, 1274, 145.0, 1079.0, 1274.0, 1274.0, 0.08319421411972203, 10.00054032908858, 0.047955831498438725], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-3", 15, 0, 0.0, 308.53333333333336, 140, 971, 142.0, 971.0, 971.0, 971.0, 0.08333425926954743, 3.2865382532028136, 0.04811793915765731], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-1", 3, 0, 0.0, 245.66666666666666, 142, 440, 155.0, 440.0, 440.0, 440.0, 0.016716351377705958, 0.004472929958487727, 0.00953354414509793], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-0", 15, 0, 0.0, 142.86666666666667, 140, 149, 142.0, 146.6, 149.0, 149.0, 0.08333333333333333, 0.061930338541666664, 0.041829427083333336], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-0", 3, 0, 0.0, 239.33333333333334, 143, 426, 149.0, 426.0, 426.0, 426.0, 0.016716723967881604, 0.01242326849566201, 0.00839101183544057], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-1", 15, 0, 0.0, 233.0, 136, 642, 143.0, 523.2, 642.0, 642.0, 0.08319421411972203, 0.03892145980887516, 0.0465150983632925], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574", 3, 0, 0.0, 151.66666666666666, 150, 154, 151.0, 154.0, 154.0, 154.0, 0.016836528532303687, 0.013252189450231221, 0.005984859751717326], "isController": false}, {"data": ["deleteAccount", 13, 2, 15.384615384615385, 563.4615384615383, 141, 1018, 502.0, 969.5999999999999, 1018.0, 1018.0, 0.08128759551292472, 0.01577267572189638, 0.055317332313069796], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=9eb0cbab-5c9a-4772-85a4-ec6194d1224d", 1, 0, 0.0, 457.0, 457, 457, 457.0, 457.0, 457.0, 457.0, 2.1881838074398248, 0.3953261761487965, 1.5086501641137855], "isController": false}, {"data": ["https://demoqa.com/Account/v1/GenerateToken", 22, 0, 0.0, 1282.2272727272727, 868, 3775, 1109.0, 1712.8999999999999, 3472.7499999999955, 3775.0, 0.1028003756886457, 0.05320722569822482, 0.04728415717710168], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574", 3, 0, 0.0, 487.0, 297, 866, 298.0, 866.0, 866.0, 866.0, 0.016702298236237305, 0.02588530009854356, 0.03756386019341261], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=e7083e40-67df-4854-a1df-f7888baaa855", 1, 0, 0.0, 273.0, 273, 273, 273.0, 273.0, 273.0, 273.0, 3.663003663003663, 0.6617731227106226, 2.525469322344322], "isController": false}, {"data": ["addBook", 60, 15, 25.0, 1425.5166666666669, 714, 5826, 1107.0, 2112.2, 4156.2499999999945, 5826.0, 0.2786084436932335, 84.45811818570182, 1.0118782968665838], "isController": true}, {"data": ["https://demoqa.com/books-0", 55, 0, 0.0, 242.01818181818183, 134, 765, 145.0, 568.4, 592.9999999999997, 765.0, 0.2479610836350193, 0.18427576625610323, 0.11986400038997516], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=bcdc3021-c838-4990-aefd-82d6ffceae0c", 1, 0, 0.0, 274.0, 274, 274, 274.0, 274.0, 274.0, 274.0, 3.6496350364963503, 0.6593578923357664, 2.5162522810218975], "isController": false}, {"data": ["https://demoqa.com/books-3", 55, 0, 0.0, 821.3090909090911, 662, 1216, 705.0, 1062.0, 1092.9999999999998, 1216.0, 0.24795214072861865, 72.9061621601365, 0.12470249265160019], "isController": false}, {"data": ["https://demoqa.com/books-1", 55, 0, 0.0, 235.81818181818184, 134, 443, 147.0, 432.2, 440.0, 443.0, 0.24837876406727, 0.43951398485341137, 0.1207935786186528], "isController": false}, {"data": ["https://demoqa.com/books-2", 55, 0, 0.0, 1031.1272727272728, 928, 1415, 982.0, 1250.2, 1366.9999999999998, 1415.0, 0.24745793215153428, 222.66308233459688, 0.12421228234950059], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035", 13, 0, 0.0, 144.46153846153848, 136, 152, 144.0, 150.8, 152.0, 152.0, 0.0826540862908661, 0.06174841407471929, 0.029380944736206303], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 175, 15, 8.571428571428571, 265.6914285714285, 136, 4413, 148.0, 386.4000000000002, 460.39999999999975, 3830.840000000007, 0.7121057985757884, 1.5545961024923702, 0.342081002034588], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846", 14, 0, 0.0, 187.57142857142858, 143, 444, 146.0, 434.5, 444.0, 444.0, 0.07938217983465827, 0.061474676375863284, 0.02821788423810118], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=05b7b962-7c34-49b0-b121-c0df12e542f7", 1, 0, 0.0, 539.0, 539, 539, 539.0, 539.0, 539.0, 539.0, 1.8552875695732838, 0.3351837894248608, 1.2791338126159555], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711", 17, 0, 0.0, 162.88235294117646, 137, 454, 145.0, 212.39999999999978, 454.0, 454.0, 0.09619574135794436, 0.07806509869965991, 0.03419457993583178], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/05b7b962-7c34-49b0-b121-c0df12e542f7", 3, 0, 0.0, 393.0, 250, 502, 427.0, 502.0, 502.0, 502.0, 0.029815738734620047, 0.02990308953169413, 0.019120118915104654], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=d3733542-73c0-4ff6-b908-2d8be1d9443d", 1, 0, 0.0, 625.0, 625, 625, 625.0, 625.0, 625.0, 625.0, 1.6, 0.2890625, 1.103125], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846", 14, 0, 0.0, 325.3571428571429, 279, 560, 287.0, 559.0, 560.0, 560.0, 0.07427607355453456, 0.11511340696391245, 0.16704863026962216], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=603af21d-933b-4b51-b6ee-ac2462ae1ec4", 1, 0, 0.0, 546.0, 546, 546, 546.0, 546.0, 546.0, 546.0, 1.8315018315018314, 0.3308865613553113, 1.262734661172161], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244", 15, 0, 0.0, 531.6, 284, 1416, 560.0, 1234.2, 1416.0, 1416.0, 0.08312828356720091, 13.371698551558934, 0.18412157130467072], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/fa3a7891-b1e6-4086-a649-9bc19caed953", 1, 0, 0.0, 277.0, 277, 277, 277.0, 277.0, 277.0, 277.0, 3.6101083032490977, 1.1528373194945847, 2.1540782942238264], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=103d470a-34b3-4bf0-96ce-a35c3a9f9980", 1, 0, 0.0, 520.0, 520, 520, 520.0, 520.0, 520.0, 520.0, 1.9230769230769231, 0.3474308894230769, 1.3258713942307692], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296", 19, 0, 0.0, 146.89473684210523, 138, 179, 144.0, 157.0, 179.0, 179.0, 0.080752785971116, 0.06695226102488036, 0.02870509188817014], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862", 17, 0, 0.0, 149.76470588235296, 141, 186, 147.0, 165.2, 186.0, 186.0, 0.09685616290067116, 0.0751959467832359, 0.03442933915609795], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/df9284b6-3849-4509-b5d6-ba84b25c1865", 3, 0, 0.0, 350.6666666666667, 240, 553, 259.0, 553.0, 553.0, 553.0, 0.07761163139649196, 0.03648150902881978, 0.049770479769234745], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/4558338d-48d3-40b0-89f9-4abf3fa95194", 1, 0, 0.0, 269.0, 269, 269, 269.0, 269.0, 269.0, 269.0, 3.717472118959108, 1.1871224442379182, 2.218140102230483], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-0", 13, 0, 0.0, 185.69230769230768, 136, 427, 143.0, 424.2, 427.0, 427.0, 0.07738049178278701, 0.05750640063154386, 0.03884137966440676], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-1", 13, 0, 0.0, 292.9230769230769, 137, 428, 419.0, 426.8, 428.0, 428.0, 0.07738003119010488, 0.029645294401257127, 0.04363089799526196], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-2", 13, 0, 0.0, 278.46153846153845, 136, 976, 146.0, 801.5999999999999, 976.0, 976.0, 0.0773795706029059, 5.375119091995382, 0.04497920052022881], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-3", 13, 0, 0.0, 313.7692307692307, 136, 983, 144.0, 759.7999999999997, 983.0, 983.0, 0.07738233420834896, 1.769481467675018, 0.04505637563468395], "isController": false}]}, function(index, item){
        switch(index){
            // Errors pct
            case 3:
                item = item.toFixed(2) + '%';
                break;
            // Mean
            case 4:
            // Mean
            case 7:
            // Median
            case 8:
            // Percentile 1
            case 9:
            // Percentile 2
            case 10:
            // Percentile 3
            case 11:
            // Throughput
            case 12:
            // Kbytes/s
            case 13:
            // Sent Kbytes/s
                item = item.toFixed(2);
                break;
        }
        return item;
    }, [[0, 0]], 0, summaryTableHeader);

    // Create error table
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["406/Not Acceptable", 7, 20.0, 0.532724505327245], "isController": false}, {"data": ["Test failed: code expected to contain /200/", 4, 11.428571428571429, 0.30441400304414], "isController": false}, {"data": ["Test failed: code expected to contain /204/", 2, 5.714285714285714, 0.15220700152207], "isController": false}, {"data": ["401/Unauthorized", 22, 62.857142857142854, 1.67427701674277], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 1314, 35, "401/Unauthorized", 22, "406/Not Acceptable", 7, "Test failed: code expected to contain /200/", 4, "Test failed: code expected to contain /204/", 2, "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book", 15, 4, "401/Unauthorized", 4, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 13, 6, "Test failed: code expected to contain /200/", 4, "Test failed: code expected to contain /204/", 2, "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 3, 3, "401/Unauthorized", 3, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 23, 7, "406/Not Acceptable", 7, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 175, 15, "401/Unauthorized", 15, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
